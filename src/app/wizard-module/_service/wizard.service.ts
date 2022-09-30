import { Injectable } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Utility } from 'src/app/_helper/utils';
import { Router } from '@angular/router';
import { UtilsService } from 'src/app/_services/utils.service';
import { firstValueFrom, forkJoin, Observable, map } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { UntypedFormGroup } from '@angular/forms';
import { PrefrencesService } from 'src/app/_services/preferences.service';

@Injectable()
export class WizardService {
    apiCount = 0;
    activityStartTime = 0;
    responseFromApi: any;
    navigationId: any;
    wizardTitle: string;
    wizardRedirectionURL: string;
    createAnother: boolean;
    edit: boolean;
    duplicateData: boolean;
    wizardData: any
    createAnotherFunction: any;

    constructor(private dataShare: DataShareService, private service: ApiService,
        private mixpanelService: MixpanelService, private utilService: UtilsService,
        private fieldCS: FieldControlService, private router: Router,
        private preferences: PrefrencesService) { }

    async submitWizard(wizardData: any, id: string, duplicateData: boolean, activityStartTime: number, wizardTitle: string, wizardRedirectionURL: string, createAnother: any, createAnotherFunction: any) {
        this.wizardTitle = wizardTitle;
        this.activityStartTime = activityStartTime;
        this.wizardRedirectionURL = wizardRedirectionURL;
        this.createAnother = createAnother;
        this.edit = !!id;
        this.duplicateData = duplicateData;
        this.wizardData = wizardData;
        this.createAnotherFunction = createAnotherFunction;
        this.responseFromApi = null;
        this.navigationId = null;
        
        if (wizardData?.url) {
          this.dataShare.setLoaderState({ loading: true });
          let submitFormData: any;
          const data = JSON.parse(sessionStorage.getItem('wizardProcessed'));
          let fieldsProcessed = JSON.parse(sessionStorage.getItem("fieldsProcessed"));
          if (id && !duplicateData) {
            submitFormData = { id: parseInt(id, 0) };
            fieldsProcessed.push('targetingJSON');
            if (fieldsProcessed && Array.isArray(fieldsProcessed) && fieldsProcessed.length > 0) {
                fieldsProcessed.forEach(key => {
                    if (data.hasOwnProperty(key)) {
                        submitFormData[key] = data[key];
                    }
                });
            }
          } else if (!id || (id && duplicateData)) {
            submitFormData = data;
            fieldsProcessed.push('targetingJSON');
            Object.keys(submitFormData).filter(el => { if (!fieldsProcessed.includes(el)) { delete submitFormData[el] } });
          }
          this.changeParamForSubmit(submitFormData, wizardData, id, duplicateData);
          if (wizardData && wizardData['meta'] && wizardData['meta']['api_urls']) {
            let api_urls = wizardData['meta']['api_urls'];
            const apiURLSequence = [... new Set(api_urls.map(el => el.orderingSequence))];
            this.apiCount = 0;
            await (apiURLSequence.reduce(async (urlFn, urlCount, index) => {
                await urlFn;
                if (urlCount > 1) {
                    let apiOrderingSeqArr = api_urls.filter(el => el && el.orderingSequence && el.orderingSequence === index + 1);
                    apiOrderingSeqArr.forEach(element => {
                        this.apiCount += 1;
                        this.createEditWizardData(element, submitFormData, api_urls.length, id, duplicateData);
                    });
                } else {
                    if (urlCount === 1) {
                        this.apiCount += 1;
                        await this.createEditWizardData(api_urls[0], submitFormData, api_urls.length, id, duplicateData);
                    }
                }
            }, Promise.resolve(0)));
          } else {
            this.apiCount = 1;
            await this.createEditWizardData({ 'url': wizardData['url'], 'setNavigation': true, 'setNavigationKey': 'id' }, submitFormData, 1, id, duplicateData);
          }
        }
      }

    changeParamForSubmit(formData: any, wizardData: any, id: string, duplicateData: boolean) {
        if (wizardData?.meta?.changeParamForSubmit) {
            wizardData['meta']['changeParamForSubmit'].forEach((el: any) => {
                if (el['matches']) {
                    let id: any;
                    if (typeof formData[el['matches']['key']] === 'object') {
                        id = formData[el['matches']['key']]['id']
                    } else {
                        id = formData[el['matches']['key']]
                    }
                    if (el['matches']['value'] === id) {
                        if (el['value']) {
                            formData[el['value']] = formData[el['key']]
                            delete formData[el['key']];
                        } else {
                            delete formData[el['key']];
                        }
                    }
                } else {
                    let newData = this.utilService.getValueFromInfiniteDepth(el['key'], formData);
                    if (newData) {
                        formData[el['value']] = newData;
                    }
                    if (!el['keep']) {
                        delete formData[el['key']];
                    }
                }
            });
        }
        if (id && !duplicateData && wizardData?.meta?.removeOnEdit) {
            wizardData['meta']['removeOnEdit'].forEach((key: string) => {
                delete formData[key];
            });
        }
    }

    async createEditWizardData(metaDataURL: any, submitFormData: any, customPostUrlLength: number, id: string, duplicateData: boolean) {
        let response;
        let isError = false;
        if (metaDataURL) {
            let newSubmitFormData;
            if (metaDataURL['checkToBypassAPI']) {
                const data = JSON.parse(sessionStorage.getItem("wizard"));
                let searchKey = metaDataURL['checkToBypassAPI']['key'];
                let mappedKey = metaDataURL['checkToBypassAPI']['mappedKey'];
                if (searchKey && data[searchKey] && typeof (data[searchKey]) === 'object') {
                    if (data[searchKey].hasOwnProperty(mappedKey) && data[searchKey][mappedKey] === metaDataURL['checkToBypassAPI']['value']) {
                        isError = false;
                        this.toNavigate(customPostUrlLength, isError, metaDataURL, id, duplicateData);
                        return;
                    }
                }
            }
            const getKeyFromResponse = metaDataURL['getKeyFromResponse'];
            let excludingKeysFromJSON = metaDataURL['exlcudeKeys'];
            let includingKeysFromJSON = metaDataURL['inlcudeKeys'];
            let isTargetingComponent = metaDataURL['isTargetingComponent'];
            if (excludingKeysFromJSON && Array.isArray(excludingKeysFromJSON)) {
                newSubmitFormData = Object.entries(submitFormData).filter(entery => !excludingKeysFromJSON.includes(entery[0])).reduce((accum, [k, v]) => { accum[k] = v; return accum; }, {});
            }
            if (includingKeysFromJSON && Array.isArray(includingKeysFromJSON)) {
                newSubmitFormData = Object.entries(submitFormData).filter(entery => includingKeysFromJSON.includes(entery[0])).reduce((accum, [k, v]) => { accum[k] = v; return accum; }, {});
                if (isTargetingComponent) {
                    newSubmitFormData = newSubmitFormData['targetingJSON'];
                }
            }
            if (!excludingKeysFromJSON && !includingKeysFromJSON) {
                newSubmitFormData = Object.assign({}, submitFormData);
            }
            if (getKeyFromResponse && this.responseFromApi) {
                const responseFromApi = this.responseFromApi;
                metaDataURL['url'] = eval(metaDataURL['url']);
            }
            if (newSubmitFormData) {
                if (id && !isTargetingComponent && !duplicateData) {
                    let api = this.service.patchBaseURL(metaDataURL['url'], id, newSubmitFormData);
                    await firstValueFrom(api).then(result => {
                        if (result) {
                            response = result;
                            this.setKeysBasedOnAPIResponse(response, metaDataURL);
                            if (this.apiCount == 1) {
                                this.mixpanelWidgetEvent(true, 'NA', result.id, (duplicateData ? 'Duplicate' : (id ? 'Update' : 'Create')));
                            }
                            return response;
                        }
                    }, (error) => {
                        isError = true;
                        if (this.apiCount == 1) {
                            this.mixpanelWidgetEvent(false, error.toString(), id.toString(), (duplicateData ? 'Duplicate' : (id ? 'Update' : 'Create')));
                        }
                        return response;
                    });
                } else {
                    let api = this.service.postBaseURL(metaDataURL['url'], newSubmitFormData);
                    if (metaDataURL?.patchRequest && this.responseFromApi) {
                        api = this.service.patchBaseURL(metaDataURL['url'], this.responseFromApi, newSubmitFormData);
                    }
                    await api.toPromise().then(result => {
                        if (result) {
                            response = result;
                            this.setKeysBasedOnAPIResponse(response, metaDataURL);
                            if (this.apiCount == 1) {
                                this.mixpanelWidgetEvent(true, 'NA', result.id, (duplicateData ? 'Duplicate' : (id ? 'Update' : 'Create')));
                            }
                            return response;
                        }
                    }, (error) => {
                        isError = true;
                        this.utilService.setToast(error,'error',{checkForNonFieldErrors:true});
                        this.dataShare.setLoaderState({ loading: false });
                        if (this.apiCount == 1) {
                            this.mixpanelWidgetEvent(false, error.toString(), '', (duplicateData ? 'Duplicate' : (id ? 'Update' : 'Create')));
                        }
                        return response;
                    });
                }
            }
            this.toNavigate(customPostUrlLength, isError, metaDataURL, id, duplicateData);
        }
        return response;
    }

    toNavigate(customPostUrlLength: any, isError: boolean, metaDataURL: any, id: string, duplicateData: boolean) {
        let activeUrl, urlId;
        [activeUrl, urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    
        if (this.apiCount === customPostUrlLength) {
            let successMessage, errorMessage;
            if (id && !duplicateData) {
                if (metaDataURL) {
                    successMessage = metaDataURL.hasOwnProperty('successMessage') ? metaDataURL['successMessage'].replace('created', 'updated') : `${this.wizardTitle} updated successfully`;
                    errorMessage = metaDataURL.hasOwnProperty('errorMessage') ? metaDataURL['errorMessage'].replace('created', 'updated') : `${this.wizardTitle} could not be updated`;
                } else {
                    successMessage = `${this.wizardTitle} updated successfully`;
                    errorMessage = `${this.wizardTitle} could not be updated`;
                }
                this.redirectToNewlyCreated(successMessage, errorMessage, isError, id);
            } else if (duplicateData) {
                if (metaDataURL) {
                    successMessage = metaDataURL.hasOwnProperty('successMessage') ? metaDataURL['successMessage'].replace('created', 'duplicated') : `${this.wizardTitle} duplicated successfully`;
                    errorMessage = metaDataURL.hasOwnProperty('errorMessage') ? metaDataURL['errorMessage'].replace('created', 'duplicated') : `${this.wizardTitle} could not be duplicated`;
                } else {
                    successMessage = `${this.wizardTitle} duplicated successfully`;
                    errorMessage = `${this.wizardTitle} could not be duplicated`;
                }
                if (activeUrl.includes('leadDetail') || activeUrl.includes('lineItemDetail')|| activeUrl.includes('revenueDrilldown') || activeUrl === '/core') {
                    this.apiCount = 0;
                    this.dataShare.setLoaderState({ loading: false });
                    this.createAnotherFunction.ngOnDestroy();
                    setTimeout(() => {
                        this.dataShare.toggleReloadDatatable(true);
                        (!isError) ? this.utilService.setToast(successMessage, 'success') : this.utilService.setToast(errorMessage, 'error');
                    }, 500);
                } else {
                    this.redirectToNewlyCreated(successMessage, errorMessage, isError, id);
                }
            } else {
                if (metaDataURL) {
                    successMessage = metaDataURL.hasOwnProperty('successMessage') ? metaDataURL['successMessage'] : `${this.wizardTitle} created successfully`;
                    errorMessage = metaDataURL.hasOwnProperty('errorMessage') ? metaDataURL['errorMessage'] : `${this.wizardTitle} could not be created`;
                } else {
                    successMessage = `${this.wizardTitle} created successfully`;
                    errorMessage = `${this.wizardTitle} could not be created`;
                }
                this.redirectToNewlyCreated(successMessage, errorMessage, isError, id);
            }
        }
    }

    redirectToNewlyCreated(successMessage: string, errorMessage: string, isError: boolean, id: string) {
        if (this.navigationId && !isError) {
            this.apiCount = 0;
            this.dataShare.setLoaderState({ loading: false });

            if (this.createAnother) {
                setTimeout(() => {
                    this.utilService.setToast(successMessage, 'success');
                }, 500);
                this.createAnotherFunction.function();
            } else {
                setTimeout(() => {
                    this.utilService.setToast(successMessage, 'success');
                }, 500);
                let activeUrl: string, urlId: string;
                [activeUrl, urlId] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
                if (!this.wizardData.redirectionURL || (this.wizardData.meta && this.wizardData.meta.nonRedirectionRoutes 
                    && this.wizardData.meta.nonRedirectionRoutes.includes(activeUrl)) || (this.edit && !this.duplicateData)) {
                    this.dataShare.setReloadtargeting(true);
                    this.dataShare.toggleReloadDatatable(true);
                    this.dataShare.toggleReloadTabCount(true);
                    this.dataShare.setPageReload(true);
                } else if (this.wizardData.redirectionURL) {
                    this.router.navigate([this.wizardRedirectionURL, this.navigationId]);
                }
                this.createAnotherFunction.ngOnDestroy();
            }
        } else {
            this.utilService.setToast(errorMessage, 'error');
            this.apiCount = 0;
            this.dataShare.setLoaderState({ loading: false });
        }
    }

    setKeysBasedOnAPIResponse(response, postUrlObj) {
      if (response && postUrlObj['setKeyFromResponse'] && postUrlObj['setResponseKey']) {
        this.responseFromApi = response[postUrlObj['setResponseKey']];
      }
      if (response && postUrlObj['setNavigation'] && postUrlObj['setNavigationKey']) {
        this.navigationId = response[postUrlObj['setNavigationKey']];
      }
    }

    async formGroupValidation(data: any, formName: string) {
        let formGroupConfig: any;
        await firstValueFrom(this.service.getFormGroupConfiguration(formName)).then(result => {
            formGroupConfig = result;
        });
        if (formGroupConfig && Array.isArray(formGroupConfig.results) && formGroupConfig.results.length > 0) {
            const extraFields = await this.fieldCS.getDynamicField(formGroupConfig.results[0].fields, this.service);
            if (extraFields && extraFields.length > 0) {
                formGroupConfig.results[0].fields.push(...extraFields);
            }
        }
        let fields = this.fieldCS.toFormFieldObjects(formGroupConfig.results[0].fields);
        fields = this.fieldCS.populateValuesToFormFields(fields, data);
        let formGroup: UntypedFormGroup = this.fieldCS.toFormGroup(fields);
        this.fieldCS.setValueToFormControl(formGroup, fields, data);
        return formGroup.valid;
    }

    async targetingValidation(data: any, preset: string) {
        let presetConfig: any;
        let observableArray: Array<Observable<any>> = [];
        let allFormConfig: any;
        
        await firstValueFrom(this.service.getTabMenuList(preset)).then(result => {
            presetConfig = result;
        });

        for (let i = 0; i < presetConfig.length; i++) {
            const presetFormId = presetConfig[i].form;
            const presetForm = presetConfig[i].form__name;
            observableArray.push(this.service.getFormGroupConfigurationByFormNameAndId(presetForm, presetFormId).pipe(map(result => result?.results?.[0])));
        }

        await firstValueFrom(forkJoin(observableArray)).then(result => {
            allFormConfig = result.filter(form => form?.meta?.showIsRequired);
        });

        return this.processEachTargetingForm(data, allFormConfig);
    }

    processEachTargetingForm(data: any, forms: Array<any>) {
        let validStatus = true;
        if (forms.length > 0 && data?.targetingJSON) {
            for (let i = 0; i < forms.length; i++) {
                let form = forms[i];
                let exists = false;
                let processed = data?.targetingJSON?.processed ? data.targetingJSON.processed : data.targetingJSON;
                for (let j = 0; j < form.fields.length; j++) {
                    let field = form.fields[j];
                    let targetingKeyArray = Object.values(processed);
                    for (let k = 0; k < targetingKeyArray.length; k++) {
                        let target = targetingKeyArray[k];
                        if (target.hasOwnProperty(field.key)) {
                            exists = true;
                        }
                    }
                }
                if (!exists) {
                    validStatus = false;
                }
            }
        } else if (forms.length == 0) {
            validStatus = true;
        } else {
            validStatus = false;
        }
        return validStatus;
    }

    // Function for Mixpanel Tracking
    mixpanelWidgetEvent(success: boolean, error: string, id: string, type: string) {
      let timeTaken = new Date().getTime() - this.activityStartTime;
      this.mixpanelService.wizardEvent(this.wizardTitle, type, success, error, id, timeTaken);
    }

    async getNoTargetingServers() {
        let noTargetingServers = [];
        await firstValueFrom(this.preferences.getPreferences()).then(preferences => {
            let index = preferences.findIndex(preference => preference['name'] == 'noTargetingServer');
            if (index > -1) {
                noTargetingServers = preferences[index]['value'].split(',');
            }
        })
        return noTargetingServers;
    }
}
