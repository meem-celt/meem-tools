import { Injectable } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Router } from '@angular/router';
import { UtilsService } from 'src/app/_services/utils.service';
import { firstValueFrom, forkJoin, Observable } from 'rxjs';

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
        private router: Router) { }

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
        let api_urls: any[];
        this.apiCount = 0;
        if (wizardData?.meta?.api_urls) {
            api_urls = wizardData.meta.api_urls;
        } else {
            api_urls = [{ url: wizardData.url, setNavigation: true, setNavigationKey: 'id', orderingSequence: 1 }];
        }
        for (let i = 0; i < api_urls.length; i++) {
            this.apiCount += 1;
            let success: boolean;
            let apiUrl = api_urls.find(el => el?.hasOwnProperty('orderingSequence') && el.orderingSequence === i + 1);
            await this.createEditWizardData(apiUrl, submitFormData, api_urls.length, id, duplicateData).then(result => {
                success = result;
            });
            if (!success) {
                return false;
            }
        }
        return true;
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

    async createEditWizardData(metaDataURL: any, submitFormData: any, customPostUrlLength: number, id: string, duplicateData: boolean): Promise<boolean> {
        let response: any;
        let isError = false;
        if (metaDataURL) {
            let createEditUrl = metaDataURL['url'];
            let newSubmitFormData: any;
            if (metaDataURL['checkToBypassAPI']) {
                const data = JSON.parse(sessionStorage.getItem("wizard"));
                let searchKey = metaDataURL['checkToBypassAPI']['key'];
                let mappedKey = metaDataURL['checkToBypassAPI']['mappedKey'];
                if (searchKey && data[searchKey] && typeof (data[searchKey]) === 'object') {
                    if (data[searchKey].hasOwnProperty(mappedKey) && data[searchKey][mappedKey] === metaDataURL['checkToBypassAPI']['value']) {
                        isError = false;
                        this.toNavigate(customPostUrlLength, isError, metaDataURL, id, duplicateData);
                        return true;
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
            if (getKeyFromResponse) {
                const responseFromApi = this.responseFromApi;
                createEditUrl = eval(metaDataURL['url']);
            }
            if (newSubmitFormData) {
                let api: Observable<any>;
                if (metaDataURL['isArray']) {
                    let apiArray: Observable<any>[];
                    newSubmitFormData = newSubmitFormData[Object.keys(newSubmitFormData)[0]];
                    newSubmitFormData.forEach((rowData: any) => {
                        if (rowData?.id) {
                            apiArray.push(this.service.patchBaseURL(createEditUrl, id, rowData));
                        } else {
                            apiArray.push(this.service.postBaseURL(createEditUrl, rowData));
                        }
                    });
                    api = forkJoin(apiArray);
                } else if (id && !isTargetingComponent && !duplicateData) {
                    api = this.service.patchBaseURL(createEditUrl, id, newSubmitFormData);
                } else {
                    api = this.service.postBaseURL(metaDataURL['url'], newSubmitFormData);
                    if (metaDataURL?.patchRequest && this.responseFromApi) {
                        api = this.service.patchBaseURL(metaDataURL['url'], this.responseFromApi, newSubmitFormData);
                    }
                }
                return await firstValueFrom(api).then(result => {
                    response = result;
                    this.setKeysBasedOnAPIResponse(response, metaDataURL);
                    if (this.apiCount == 1) {
                        this.mixpanelWidgetEvent(true, 'NA', result.id, (duplicateData ? 'Duplicate' : (id ? 'Update' : 'Create')));
                    }
                    this.toNavigate(customPostUrlLength, isError, metaDataURL, id, duplicateData);
                    return true;
                }, (error) => {
                    isError = true;
                    if (this.apiCount == 1) {
                        this.mixpanelWidgetEvent(false, error.toString(), id ? id.toString() : '', (duplicateData ? 'Duplicate' : (id ? 'Update' : 'Create')));
                    }
                    this.toNavigate(customPostUrlLength, isError, metaDataURL, id, duplicateData);
                    return false;
                });
            }
        }
        return response;
    }

    createAndUpdateMultipleRequests(requests: Observable<any>[]): Promise<any> {
        return new Promise((resolve, reject) => {
            forkJoin(requests).subscribe({
                next: (result) => { resolve(result) },
                error: (error) => { reject(error) }
            });
        })
    }

    toNavigate(customPostUrlLength: any, isError: boolean, metaDataURL: any, id: string, duplicateData: boolean) {
        if (metaDataURL?.successMessage && metaDataURL?.errorMessage) {
            let successMessage: string, errorMessage: string, title: string;
            title = duplicateData ? 'duplicated' : (id ? 'updated' : 'created');
            successMessage = metaDataURL.successMessage.replace('created', title);
            errorMessage = metaDataURL.errorMessage.replace('created', title);
            setTimeout(() => {
                this.utilService.setToast(!isError ? successMessage : errorMessage, !isError ? 'success' : 'error');
            }, 500);
        }
        if (this.apiCount === customPostUrlLength) {
            this.apiCount = 0;
            this.dataShare.setLoaderState({ loading: false });
            if (this.navigationId && !isError) {
                this.redirectToNewlyCreated();
            }
        }
    }

    redirectToNewlyCreated() {
        if (this.createAnother) {
            this.createAnotherFunction.function();
        } else {
            let activeUrl = this.utilService.getIdFromRoute();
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
    }

    setKeysBasedOnAPIResponse(response, postUrlObj) {
      if (response && postUrlObj['setKeyFromResponse'] && postUrlObj['setResponseKey']) {
        this.responseFromApi = response[postUrlObj['setResponseKey']];
      }
      if (response && postUrlObj['setNavigation'] && postUrlObj['setNavigationKey']) {
        this.navigationId = response[postUrlObj['setNavigationKey']];
      }
    }

    // Function for Mixpanel Tracking
    mixpanelWidgetEvent(success: boolean, error: string, id: string, type: string) {
      let timeTaken = new Date().getTime() - this.activityStartTime;
      this.mixpanelService.wizardEvent(this.wizardTitle, type, success, error, id, timeTaken);
    }
}
