import { Injectable } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { Router } from '@angular/router';
import { UtilsService } from 'src/app/_services/utils.service';
import { lastValueFrom, forkJoin, Observable, map, catchError, of, tap } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { UntypedFormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input.field';
import { Utility } from 'src/app/_helper/utils';

@Injectable()
export class WizardService {
    apiCount = 0;
    activityStartTime = 0;
    responseFromApi: any;
    navigationId: any;
    wizardTitle: string;
    wizardRedirectionURL: string;
    createAnother: boolean|string;
    edit: boolean;
    duplicateData: boolean;
    wizardData: any
    createAnotherFunction: any;
    allFields: BaseInputField<any>[];
    hasUpload = false;

    constructor(private dataShare: DataShareService, private service: ApiService,
        private mixpanelService: MixpanelService, private utilService: UtilsService,
        private fieldCS: FieldControlService, private router: Router) { }

    async submitWizard(wizardData: any, id: string, duplicateData: boolean, activityStartTime: number, wizardTitle: string, 
        createAnother: boolean|string, createAnotherFunction: any, hasUpload = false, data?: any, processedData?: any, formType = 'wizard') {
        this.wizardTitle = wizardTitle;
        this.activityStartTime = activityStartTime;
        this.wizardData = wizardData;
        this.wizardRedirectionURL = this.wizardData?.redirectionURL ?? '';
        this.createAnother = createAnother;
        this.edit = !!id;
        this.duplicateData = duplicateData;
        this.createAnotherFunction = createAnotherFunction;
        this.responseFromApi = null;
        this.navigationId = null;
        this.hasUpload = hasUpload;
        let overallFormData: any;
        let submitFormData: any;
        if (data) {
            overallFormData = { ...data };
        } else {
            overallFormData = JSON.parse(sessionStorage.getItem('wizard'));
        }
        if (processedData) {
            submitFormData = { ...processedData };
        } else {
            submitFormData = JSON.parse(sessionStorage.getItem('wizardProcessed'));
            this.dataShare.setLoaderState({ loading: true });
        }
        submitFormData = this.changeParamForSubmit(submitFormData, wizardData, id, duplicateData);
        let api_urls: any[];
        this.apiCount = 0;
        if (wizardData?.meta?.api_urls) {
            const apiUrlsMeta = wizardData?.meta?.api_urls;
            api_urls = Array.isArray(apiUrlsMeta) ? apiUrlsMeta : (typeof (createAnother) === 'string' && apiUrlsMeta?.[createAnother]) ? apiUrlsMeta[createAnother]  : (apiUrlsMeta?.['submit']) ?? [];
            if(typeof(createAnother) === 'string' && wizardData?.meta?.createAnotherDict) {
                this.createAnother = createAnother ? wizardData.meta.createAnotherDict[createAnother] : wizardData.meta.createAnotherDict['submit'];
            }
        } else {
            api_urls = [{ url: wizardData.url, setNavigation: true, setNavigationKey: 'id', orderingSequence: 1 }];
        }
        for (let i = 0; i < api_urls.length; i++) {
            this.apiCount += 1;
            let success: boolean;
            let apiUrl = api_urls.find(el => el?.hasOwnProperty('orderingSequence') && el.orderingSequence === i + 1);
            await this.createEditWizardData(apiUrl, overallFormData, submitFormData, id, duplicateData, formType).then(result => {
                success = result;
            });
            if (success !== true) {
                if (this.apiCount > 1) {
                    return true;
                } else {
                    return success['status'] == 500 ? {} : success;
                }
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
        return formData;
    }

    async createEditWizardData(metaDataURL: any, overallFormData: any, submitFormData: any, id: string, duplicateData: boolean, formType: string): Promise<any> {
        let wizardSession = JSON.parse(sessionStorage.getItem('wizard'));
        let wizardProcessedSession = JSON.parse(sessionStorage.getItem('wizardProcessed'));
        let isError = false;
        let createEditUrl = metaDataURL['url'];
        let newSubmitFormData: any;        
        let keyFrom;
        if (metaDataURL['checkToBypassAPI']) {
            const data = JSON.parse(sessionStorage.getItem("wizard"));
            let searchKey = metaDataURL['checkToBypassAPI']['key'];
            let mappedKey = metaDataURL['checkToBypassAPI']['mappedKey'];
            if (searchKey && data[searchKey] && typeof (data[searchKey]) === 'object') {
                if (data[searchKey].hasOwnProperty(mappedKey) && data[searchKey][mappedKey] === metaDataURL['checkToBypassAPI']['value']) {
                    isError = false;
                    this.toNavigate(isError, metaDataURL, id, duplicateData);
                    return true;
                }
            }
        }
        const getKeyFromResponse = metaDataURL['getKeyFromResponse'];
        let excludingKeysFromJSON = metaDataURL['exlcudeKeys'];
        let includingKeysFromJSON = metaDataURL['inlcudeKeys'];
        let isTargetingComponent = metaDataURL['isTargetingComponent'];
        const responseFromApi = this.responseFromApi;
        if (excludingKeysFromJSON && Array.isArray(excludingKeysFromJSON)) {
            newSubmitFormData = Utility.excludeKeysFromJSON(submitFormData, excludingKeysFromJSON);
        }
        if (includingKeysFromJSON && Array.isArray(includingKeysFromJSON)) {
            newSubmitFormData = Utility.includeKeysFromJSON(submitFormData, includingKeysFromJSON);
            if (isTargetingComponent) {
                newSubmitFormData = newSubmitFormData['targetingJSON'];
            }
        }
        if (!excludingKeysFromJSON && !includingKeysFromJSON) {
            newSubmitFormData = Object.assign({}, submitFormData);
        }
        if (getKeyFromResponse) {
            createEditUrl = eval(metaDataURL['url']);
        }
        if (!newSubmitFormData || (typeof newSubmitFormData == 'object' && !Array.isArray(newSubmitFormData) && !Object.keys(newSubmitFormData).length)) {
            if (metaDataURL?.setResponseKey && metaDataURL?.setKeyFromResponse) {
                if (overallFormData) {
                    this.responseFromApi = overallFormData[metaDataURL.setResponseKey];
                } else {
                    this.responseFromApi = wizardSession[metaDataURL.setResponseKey];
                }
            }
            this.toNavigate(isError, metaDataURL, id, duplicateData, true);
            return true;
        }
        let api: Observable<any>;
        if (metaDataURL['isArray']) {
            let reformedData = [];
            Object.keys(newSubmitFormData).forEach(el => {
                keyFrom = el;
                reformedData.push(...newSubmitFormData[el]);
            });
            if (reformedData?.length) {
                let apiArray: Observable<any>[] = [];
                reformedData.forEach((rowData: any, index: number) => {
                    const keyForPatchReq = metaDataURL?.['keyForPatchReq'] && rowData?.[metaDataURL.keyForPatchReq] ? rowData[metaDataURL.keyForPatchReq] : (rowData?.id ?? '');
                    if (metaDataURL?.addResponseKey) {
                        if (Array.isArray(responseFromApi)) {
                            if(metaDataURL.addResponseKey !== true) {
                                rowData = { ...rowData, ...{ [metaDataURL.addResponseKey]: responseFromApi[index] } };
                            }
                            if (metaDataURL?.includeKeysFromResponse) {
                                rowData = Utility.includeKeysFromJSON(responseFromApi[index], metaDataURL.includeKeysFromResponse);
                            }
                            if (metaDataURL?.paramMappingForResponse) {
                                rowData = metaDataURL.includeSelectiveParams ? { ...Utility.renameKeyWithNewName(metaDataURL.paramMappingForResponse, rowData) } : { ...rowData, ...Utility.renameKeyWithNewName(metaDataURL.paramMappingForResponse, rowData) };
                            }
                        } else {
                            rowData = { ...rowData, ...{ [metaDataURL.addResponseKey]: responseFromApi } };
                        }
                    }
                    if (metaDataURL?.sessionStorageKey) {
                        const sessionStorageRes = JSON.parse(sessionStorage.getItem(metaDataURL.sessionStorageKey));
                        sessionStorageRes ? rowData = { ...rowData, ...{ [metaDataURL.sessionStorageKey]: sessionStorageRes } } : '';
                    }
                    if (keyForPatchReq && !isNaN(keyForPatchReq)) {
                        apiArray.push(this.service.patchBaseURL(createEditUrl, keyForPatchReq, rowData).pipe(
                            catchError(error => { error?.error ? error.error['apiStatus'] = error.status : ''; rowData?.index ? error["index"] = rowData.index : '';  return of(error?.error); }),
                            map((res: any) => { return Object.assign(res, {"index": rowData?.index}) })
                        ));
                    } else {
                        if (rowData.hasOwnProperty(keyForPatchReq)) {
                            delete rowData[keyForPatchReq];
                        }
                        apiArray.push(this.service.postBaseURL(createEditUrl, rowData).pipe(
                            catchError(error => { error?.error ? error.error['apiStatus'] = error.status : ''; rowData?.index ? error["index"] = rowData.index : '';  return of(error?.error); }),
                            map((res: any) => { return Object.assign(res, {"index": rowData?.index}) })
                        )); 
                    }
                });
                api = forkJoin(apiArray);
            } else {
                this.toNavigate(isError, metaDataURL, id, duplicateData, true);
                return true;
            }
        } else if (id && !isTargetingComponent && !duplicateData) {
            api = this.service.patchBaseURL(createEditUrl, id, newSubmitFormData);
        } else {
            if (metaDataURL?.addResponseKey) {
                newSubmitFormData = { ...newSubmitFormData, ...{ [metaDataURL.addResponseKey]: !responseFromApi ? metaDataURL.responseKeyType === 'array' ? [] : responseFromApi : responseFromApi } };
            }
            api = this.service.postBaseURL(createEditUrl, newSubmitFormData);
            if (metaDataURL?.patchRequest && this.responseFromApi) {
                api = this.service.patchBaseURL(createEditUrl, this.responseFromApi, newSubmitFormData);
            }
        }
        return await lastValueFrom(api).then(result => {
            let responseUpdated = false;
            if (Array.isArray(result) && formType === 'wizard') {
                const updateKeysDataFromResponse = metaDataURL?.['updateKeysDataFromResponse'] ?? ["id"];
                result.forEach((resultData, index) => {
                    const updatedIndex = resultData?.index ?? index;
                    updateKeysDataFromResponse.forEach(key => {
                        if(resultData?.[key]) {
                            wizardSession[keyFrom][updatedIndex][key] = resultData[key];
                            wizardProcessedSession[keyFrom][index][key] = resultData[key];
                        }
                    });
                    responseUpdated = true;
                });
            }
            this.setKeysBasedOnAPIResponse(result, metaDataURL);
            if (this.apiCount == 1) {
                this.mixpanelWidgetEvent(true, 'NA', result.id, (duplicateData ? 'Duplicate' : (id ? 'Update' : 'Create')), formType);
            }
            isError = (Array.isArray(result) && result.some(el => el.hasOwnProperty('apiStatus')) || result.hasOwnProperty('apiStatus')) ? true : false;
            const isPartialSaved = metaDataURL?.['partialUpdateMessage'] && isError && (Array.isArray(result)) && (result.filter(el =>el['apiStatus'])).length < result.length ? true : false;
            this.toNavigate(isError, metaDataURL, id, duplicateData, false, isPartialSaved);
            const response = isError ? result : true;
            if (response == true || responseUpdated) {
                sessionStorage.setItem('wizard', JSON.stringify(wizardSession));
                sessionStorage.setItem('wizardProcessed', JSON.stringify(wizardProcessedSession));
            }
            return response;
        }, (error) => {
            isError = true;
            if (this.apiCount == 1) {
                this.mixpanelWidgetEvent(false, error.toString(), id ? id.toString() : '', (duplicateData ? 'Duplicate' : (id ? 'Update' : 'Create')), formType);
            }
            this.toNavigate(isError, metaDataURL, id, duplicateData);
            return error?.error ?? error;
        });
    }

    toNavigate(isError: boolean, metaDataURL: any, id: string, duplicateData: boolean, skip = false, isPartialUpdate = false) {
        if (metaDataURL?.successMessage && metaDataURL?.errorMessage && isError !== null && !skip) {
            let successMessage: string, errorMessage: string, title: string;
            title = duplicateData ? 'duplicated' : (id ? 'updated' : 'created');
            successMessage = metaDataURL.successMessage.replace('created', title);
            errorMessage = isPartialUpdate && metaDataURL?.partialUpdateMessage ? metaDataURL.partialUpdateMessage : metaDataURL.errorMessage.replace('created', title);
            this.utilService.setToast(!isError ? successMessage : errorMessage, !isError ? 'success' : 'error');
        }
        if (!this.wizardData?.meta?.api_urls?.length || this.apiCount === this.wizardData.meta.api_urls.length) {
            this.dataShare.setLoaderState({ loading: false });
            if (!isError) {
                if (this.hasUpload) {
                    this.dataShare.setUploadDocsAfterCreate({ 'activeURL': this.router.url, 'navigateId': this.responseFromApi, 'noRedirection': true });
                }
                this.redirectToNewlyCreated();
            }
        }
    }

    redirectToNewlyCreated() {
        if ((typeof(this.createAnother) == "boolean" && this.createAnother)|| (typeof(this.createAnother) == "string" && this.createAnother == 'createAnother')) {
            this.createAnotherFunction.function();
        } else if (this.createAnother == 'submitWithoutClose') {
            // do nothing post saving - this enbales continuing editing
        } else {
            let activeUrl = this.utilService.getRoute();
            if (!this.wizardRedirectionURL || (this.wizardData.meta && this.wizardData.meta.nonRedirectionRoutes 
                && this.wizardData.meta.nonRedirectionRoutes.includes(activeUrl)) || (this.edit && !this.duplicateData)) {
                this.dataShare.setPageReload(true);
            } else if (this.wizardRedirectionURL && this.navigationId) {
                this.router.navigate([this.wizardRedirectionURL, this.navigationId]);
            }
            this.createAnotherFunction.ngOnDestroy();
        }
    }

    setKeysBasedOnAPIResponse(response, postUrlObj) {
        if (response && postUrlObj['setResponseKey']) {
            if (postUrlObj['setKeyFromResponse']) {
                if (Array.isArray(response)) {
                    this.responseFromApi = response.map(el => el[postUrlObj['setResponseKey']]);
                } else {
                    this.responseFromApi = response[postUrlObj['setResponseKey']];
                }
            }
            if (postUrlObj['storeKeyInLocalStorage']) {
                localStorage.setItem(postUrlObj['storeKeyInLocalStorage'], response[postUrlObj['setResponseKey']]);
            }
        }
        if (response && postUrlObj['setNavigation'] && postUrlObj['setNavigationKey']) {
            this.navigationId = response[postUrlObj['setNavigationKey']];
        }
    }

    async getFormGroup(data: any, formName: string) {
        this.utilService.removeCustomFieldsData(data);
        let formGroupConfig: any;
        await lastValueFrom(this.service.getFormGroupConfiguration(formName)).then(result => {
            formGroupConfig = result;
        });
        if (formGroupConfig && Array.isArray(formGroupConfig.results) && formGroupConfig.results.length > 0) {
            this.utilService.removeCustomFieldsData(data, formGroupConfig.results[0].fields);
            const extraFields = await this.fieldCS.getDynamicField(formGroupConfig.results[0].fields, this.service, data);
            if (extraFields && extraFields.length > 0) {
                formGroupConfig.results[0].fields.push(...extraFields);
            }
        }
        let fields = this.fieldCS.toFormFieldObjects(formGroupConfig.results[0].fields);
        fields = this.fieldCS.populateValuesToFormFields(fields, data);
        let formGroup: UntypedFormGroup = this.fieldCS.toFormGroup(fields);
        this.fieldCS.setValueToFormControl(formGroup, fields, data);
        return { formGroup, fields };
    }

    async formGroupValidation(data: any, formName: string) {
        let { formGroup, fields } = await this.getFormGroup(data, formName);
        return formGroup.valid;
    }

    async formGroupProcessed(data: any, formName: string) {
        let { formGroup, fields } = await this.getFormGroup(data, formName);
        let processedFields = [];
        Object.keys(data).forEach(element => {
          let fieldConfig = fields.find(field => field.key == element);
          let disabled = formGroup?.controls?.[element]?.disabled || fieldConfig?.disabled || fieldConfig?.metaData?.['disableByDefault'];
          if ((disabled || formGroup?.controls?.[element]?.touched) && formGroup?.controls?.[element]?.dirty) {
            processedFields.push(fields.find(el => el.key === element));
          }
        });
        let processedValue = this.fieldCS.toValues(processedFields, formGroup.getRawValue());
        processedValue = this.fieldCS.setCustomFieldsData(processedValue, fields);
        return processedValue;
    }

    async targetingValidation(data: any, preset: string) {
        let presetConfig: any;
        let observableArray: Array<Observable<any>> = [];
        let allFormConfig: any;
        
        await lastValueFrom(this.service.getTabMenuList(preset)).then(result => {
            presetConfig = result;
        });

        for (let i = 0; i < presetConfig.length; i++) {
            const presetFormId = presetConfig[i].form;
            const presetForm = presetConfig[i].form__name;
            observableArray.push(this.service.getFormGroupConfigurationByFormNameAndId(presetForm, presetFormId).pipe(map(result => result?.results?.[0])));
        }

        await lastValueFrom(forkJoin(observableArray)).then(result => {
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

    async navigateToError(errors: any, wizardTabs: any[]): Promise<any> {
        let errorFields = Object.keys(errors);
        let errorTabs: number[] = [];
        let firstError = {
            tab: 0,
            field: ''
        };
        this.allFields = [];

        for (let i = 0; i < wizardTabs.length; i++) {
            if (wizardTabs[i].controlType != 'targetingComponent') {
                let dynamicFormName: string = wizardTabs[i]['formGroup'];
                if (wizardTabs[i]?.meta?.formGroup) {
                    let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
                    dynamicFormName = eval(wizardTabs[i].meta.formGroup);
                }
                let errored = await this.checkFormGroup(errorFields, dynamicFormName);
                if (errored) {
                    errorTabs.push(i);
                    if (!firstError.field) {
                        firstError.tab = i;
                        firstError.field = errored;
                    }
                }
            }
        }

        return [errorTabs, firstError, this.allFields];
    }

    async checkFormGroup(errorFields: string[], formName: string): Promise<string | false> {
        let data = JSON.parse(sessionStorage.getItem('wizard'));
        this.utilService.removeCustomFieldsData(data);
        let formGroupConfig: any;
        await lastValueFrom(this.service.getFormGroupConfiguration(formName)).then(result => {
            formGroupConfig = result;
        });
        if (formGroupConfig && Array.isArray(formGroupConfig.results) && formGroupConfig.results.length > 0) {
            this.utilService.removeCustomFieldsData(data, formGroupConfig.results[0].meta);
            const extraFields = await this.fieldCS.getDynamicField(formGroupConfig.results[0].fields, this.service, data);
            if (extraFields && extraFields.length > 0) {
                formGroupConfig.results[0].fields.push(...extraFields);
            }
        }
        let fields = this.fieldCS.toFormFieldObjects(formGroupConfig.results[0].fields);
        this.allFields = [...this.allFields, ...fields];
        fields = this.fieldCS.populateValuesToFormFields(fields, data);
        let formGroup: UntypedFormGroup = this.fieldCS.toFormGroup(fields);
        this.fieldCS.setValueToFormControl(formGroup, fields, data);
        let errored = fields.filter(field => errorFields.includes(field.key));
        if (errored.length) {
            return errored[0]['key'];
        }
        return false;
    }

    // Function for Mixpanel Tracking
    mixpanelWidgetEvent(success: boolean, error: string, id: string, type: string, formType: string) {
        let timeTaken = new Date().getTime() - this.activityStartTime;
        this.mixpanelService[formType + 'Event'](this.wizardTitle, type, success, error, id, timeTaken);
    }
}
