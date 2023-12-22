import { lastValueFrom } from "rxjs";
import { FieldControlService } from "src/app/shared-module/custom-forms/_service/field-control.service";
import { Utility } from "src/app/_helper/utils";
import { ApiService } from "src/app/_services/api.service";
import { DataShareService } from "src/app/_services/dataShare.service";
import { MixpanelService } from "src/app/_services/mixpanel.service";
import { WizardService } from "./wizard.service";
import { BulkWizardValidationService } from "./validation.service";

export class BulkService {
    config: any;
    data: any;
    rawData : any;
    mixpanelTitle: string;
    activityStartTime: number;
    goalsCompleted: boolean = true;

    constructor(private apiService: ApiService,
        private dataShare: DataShareService,
        private mixpanelService: MixpanelService,
        private wizardService: WizardService,
        private fieldCS: FieldControlService) { }

    process(data, rawData, path) {
        if (path.length === 0) {
            if (Array.isArray(data)) {
                data.forEach((element, index) => {
                    this.processSingleData(element, rawData[index]).then(processedRawData => {
                        let validRawData = false;
                        if ((Object.keys(element).includes("name") && Object.keys(rawData[index]).includes("name") && element["name"] == rawData[index]["name"])
                            || (Object.keys(element).includes("id") && Object.keys(rawData[index]).includes("id") && element["id"] == rawData[index]["id"])) {
                            validRawData = true;
                        }
                        if (validRawData) {
                            rawData[index] = processedRawData;
                        }
                    })
                });
            }
        } else {
            const key = path.splice(0, 1);
            if (key.length >= 1) {
                if (Array.isArray(data)) {
                    data.forEach((element, index) => {
                        this.process(element[key[0]], rawData[index][key[0]], path);
                    });
                }
                else {
                    this.process(data[key[0]], rawData[key[0]], path);
                }
            }
        }
    }

    changeParamForSubmit(config, formData) {
        if (config && "changeParamForSubmit" in config && config['changeParamForSubmit']) {
            config['changeParamForSubmit'].forEach(el => {
                if ("value" in el && "key" in el && el["key"] in formData) {
                    formData[el['value']] = formData[el['key']]
                    delete formData[el['key']];
                }
            });
        }
        return formData;
    }

    processData(config, data, rawData) {
        this.data = data;
        this.rawData = rawData
        this.config = config;
        if (this.config && this.config.hasOwnProperty("arrayPath")) {
            const arrayPath = this.config['arrayPath'].split("."); // lineItem.goals
            const firstKey = arrayPath.splice(0, 1);
            if (firstKey.length >= 0) {
                this.process(this.data[firstKey[0]], this.rawData[firstKey[0]], arrayPath);
            }
        }
    }

    getDataFromObject(singleData, dataConfig) {
        let localData;
        if (singleData && dataConfig) {
            let excludingKeysFromJSON = dataConfig['excludeKeys'];
            let includingKeysFromJSON = dataConfig['inlcudeKeys'];
            let sendNodeData = dataConfig['sendNodeData'] ? dataConfig['sendNodeData'] : false;
            if (excludingKeysFromJSON && Array.isArray(excludingKeysFromJSON)) {
                localData = Object.entries(singleData).filter(entery => !excludingKeysFromJSON.includes(entery[0])).reduce((accum, [k, v]) => { accum[k] = v; return accum; }, {});
            }
            if (includingKeysFromJSON && Array.isArray(includingKeysFromJSON)) {
                localData = Object.entries(singleData).filter(entery => includingKeysFromJSON.includes(entery[0])).reduce((accum, [k, v]) => { accum[k] = v; return accum; }, {});
            }
            if (sendNodeData) {
                const key = Object.keys(localData);
                if (key.length === 1) {
                    localData = localData[key[0]];
                }
            }
        }
        return localData
    }

    async processSingleData(singleData, rawData) {
        let response;
        if (this.config && this.config.hasOwnProperty('api_urls')) {
            const api_urls = this.config['api_urls'];
            const apiURLSequence = [... new Set(api_urls.map(el => el.orderingSequence))];

            await (apiURLSequence.reduce(async (urlFn, urlCount: number, index) => {
                await urlFn;
                if (urlCount > 1) {
                    let apiOrderingSeqArr = api_urls.filter(el => el && el.orderingSequence && el.orderingSequence === index + 1);
                    apiOrderingSeqArr.forEach((element, i) => {
                        singleData = this.appendAdditionalData(element, singleData);
                        response = this.createEditWizardData(element, singleData, response).then(result => {
                            if (i === 0) {
                                this.mixpanelWidgetEvent(response['status'], response['errorMessage'], response['id'], response['type']);
                            }
                            if ("result" in result) {
                                rawData = this.updateProcessedData(rawData, result, index + 1, api_urls.length);
                                response = response["result"];
                            }
                        });

                    });
                } else {
                    if (urlCount === 1 && api_urls.length >= 1) {
                        singleData = this.appendAdditionalData(api_urls[0], singleData);
                        response = await this.createEditWizardData(api_urls[0], singleData, response);
                        this.mixpanelWidgetEvent(response['status'], response['errorMessage'], response['id'], response['type']);
                        if ("result" in response) {
                            rawData = this.updateProcessedData(rawData, response, index + 1, api_urls.length);
                            response = response["result"]
                        }
                    }
                }
            }, Promise.resolve(0)));
            return rawData;
        }
    }

    async createEditWizardData(metaDataURL, submitFormData, previousResponse) {
        let url;
        submitFormData = this.changeParamForSubmit(this.config, submitFormData)
        if (metaDataURL) {
            if ("parseURL" in metaDataURL && "url" in metaDataURL && metaDataURL["parseURL"] && previousResponse) {
                if (previousResponse.hasOwnProperty('error') && previousResponse?.error) {
                    return { 'status': false, 'result': previousResponse, type: 'Create', id: '', 'errorMessage': previousResponse?.error.toString() ?? '' };
                }
                if (previousResponse['id']) {
                    url = eval(metaDataURL["url"]);
                }
            } else {
                url = metaDataURL["url"];
            }
            if (metaDataURL['checkToBypassAPI']) {
                const data = JSON.parse(sessionStorage.getItem("wizard"));
                let searchKey = metaDataURL['checkToBypassAPI']['key'];
                let mappedKey = metaDataURL['checkToBypassAPI']['mappedKey'];
                if (searchKey && data[searchKey] && typeof (data[searchKey]) === 'object') {
                    if (data[searchKey].hasOwnProperty(mappedKey) && data[searchKey][mappedKey] === metaDataURL['checkToBypassAPI']['value']) {
                        return;
                    }
                }
            }
            let newSubmitFormData = this.getDataFromObject(submitFormData, metaDataURL);
            if (newSubmitFormData && !newSubmitFormData.hasOwnProperty('id')) {
                return await lastValueFrom(this.apiService.postBaseURL(url, newSubmitFormData)).then(result => {
                    this.updateGoalData(result['id'], newSubmitFormData.name);
                    return { 'status': true, 'result': result, type: 'Create', id: result['id'], 'errorMessage': '' };
                }, error => {
                    if (typeof error.error === 'object' && Object.keys(error.error).length > 0) {
                        this.updateGoalData(error.error,submitFormData.name, true); 
                    }
                    return { 'status': false, 'result': error, type: 'Create', id: '', 'errorMessage': error.error ? error.error.toString() : '' };
                });
            } else {
                return await lastValueFrom(this.apiService.patchBaseURL(url, newSubmitFormData['id'], newSubmitFormData)).then(result => {
                    return { 'status': true, 'result': result, type: 'Update', id: newSubmitFormData['id'], 'errorMessage': '' };
                }, error => {
                    if (typeof error.error === 'object' && Object.keys(error.error).length > 0) {
                        this.updateGoalData(error.error,newSubmitFormData.name, true); 
                    }
                    return { 'status': false, 'result': error, type: 'Update', id: newSubmitFormData['id'], 'errorMessage': error.error ? error.error.toString() : '' };
                });
            }
        }
    }

    updateGoalData(value, condition, error = false) {
        this.rawData.lineItems.forEach(lineItem => {
            let key = lineItem?.goals ? 'goals' : 'proposal_line_item';
            lineItem?.[key].forEach(goal => {
                if (goal.name == condition && error) {
                    let validation = new BulkWizardValidationService(this.fieldCS, this.apiService, this.dataShare, this.wizardService);
                    goal['targetingJSON']['errors'] = validation.replaceLabels(goal, value);
                } else if (goal.name == condition) {
                    goal['id'] = value;
                }
            })
        });
    }

    appendAdditionalData(config, data: any) {
        if (config && config.hasOwnProperty('appendKeysFromStorage')) {
            let fieldsConfig = config['appendKeysFromStorage']
            let resultData = {}
            let value;
            fieldsConfig.forEach(element => {
                if (element && "storageType" in element && "storageKey" in element && "drilldown_key" in element && "data_key" in element) {
                    value = Utility.fetchFieldValueFromStorage(element["drilldown_key"], element["storageKey"], element["storageType"])
                }

                resultData = Object.assign(resultData, { [element["data_key"]]: value})
            });
            if (Array.isArray(data)) {
                data.forEach(element => {
                    element = Object.assign(element, resultData)
                });
            }
            else {
                data = Object.assign(data, resultData)
            }
        }
        return data
    }

    getProcessedData(data) {
        let newData = {};
        Object.assign(newData, data);
        Object.keys(newData).forEach(key => {
            if (typeof newData[key] === "object" && !Array.isArray(newData[key])) {
                if (newData[key].hasOwnProperty('id')) {
                    newData[key] = newData[key]['id'];
                } 
            } else if (Array.isArray(newData[key])) {
                    let values = [];
                    newData[key].forEach(element => {
                        if (typeof newData[key] === "object" && !Array.isArray(newData[key]) 
                                && element.hasOwnProperty('id')) {
                            values.push(element["id"]);
                        } else {
                            values.push(element);
                        }
                    });
                    newData[key] = values;
                } else {
                    newData[key] = newData[key];
                }
        });
        return newData;
    }

    updateProcessedData(singleData, result, currentIndex = 0, total = 0) {
        let statusObject
        if (!("bulkcreationstatus" in singleData)) {
            statusObject = {
                "bulkcreationstatus": {
                    "icon": "",
                    "completed": currentIndex,
                    "total": total,
                    "text":  currentIndex.toString() + "/" + total.toString()
                }
            };
            singleData = Object.assign(singleData, statusObject)
        }
        statusObject = singleData["bulkcreationstatus"];
        statusObject["total"] = total;
        statusObject["text"] = currentIndex.toString() + "/" + total.toString();
        statusObject["completed"] = currentIndex;
        if (result && "status" in result && result["status"]) {
            statusObject["icon"] = "<span class='icon2-ready' style='font-size: 14px;><span class='path1'></span><span class='path2'></span></span><span class='ms-2 d-color t-10'>Completed</span>";
        } else {
            statusObject["icon"] = "<span class='icon2-failed' style='font-size: 14px;'><span class='path1'></span><span class='path2'></span><span class='path3'></span></span><span class='ms-2 d-color t-10'>Failed</span>";
            this.goalsCompleted = false;
        }
        singleData = Object.assign(singleData, statusObject);

        setTimeout(() => {
            sessionStorage.setItem("wizard", JSON.stringify(this.rawData));
            this.dataShare.setBulkUploadDatatableSummaryStatus(true);
            this.dataShare.setBulkUploadCompltedStatus(this.goalsCompleted);
        }, 200);
        return singleData;
    }
  
    getCampaignType(revenueType, bulkOperationType, goalDefaultDFP, leadType) {
        let data;
        if (bulkOperationType === 'proposal') {
          data = goalDefaultDFP.filter(el => el['revenueType']['id'] === revenueType && el['leadType']['id'] === leadType['id']);
        } else {
          data = goalDefaultDFP.filter(el => el['revenueType']['id'] === revenueType);
        }
        if (data.length > 0) {
          let output = {};
          for (let [key, value] of Object.entries(data[0])) {
              if (key && value) {
                output[key] = value['id']
              }
          }
          return output;
        }
    }
  
    // Function for Mixpanel Tracking
    mixpanelWidgetEvent(success: boolean, error: string, id: string, type: string) {
      let timeTaken = new Date().getTime() - this.activityStartTime;
      this.mixpanelService.wizardEvent(this.mixpanelTitle, type, success, error, id, timeTaken);
    }
}
