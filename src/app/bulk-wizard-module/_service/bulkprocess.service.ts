import { single } from "rxjs/operators";
import { Utility } from "src/app/_helper/utils";
import { ApiService } from "src/app/_services/api.service";
import { DataShareService } from "src/app/_services/dataShare.service";

export class BulkService {
    config: any;
    data: any;

    constructor(private apiService: ApiService,
       private dataShare: DataShareService) { }

    process(data, path) {
        if (path.length === 0) {
            if (Array.isArray(data)) {
                data.forEach(element => {
                    element = this.processSingleData(element);
                });
            }
        } else {
            const key = path.splice(0, 1);
            if (key.length >= 1) {
                if (Array.isArray(data)) {
                    data.forEach(element => {
                        this.process(element[key[0]], path);
                    });
                }
                else {
                    this.process(data[key[0]], path);
                }
            }
        }
    }

    changeParamForSubmit(config, formData) {
        if (config && "changeParamForSubmit" in config && config['changeParamForSubmit']) {
          config['changeParamForSubmit'].forEach(el => {
            if ("value" in el && "key" in el && el["key"] in formData){
            formData[el['value']] = formData[el['key']]
            delete formData[el['key']];
            }
          });
        }
        return formData;
      }

    processData(config, data) {
        this.data = data;
        this.config = config;
        if (this.config && this.config.hasOwnProperty("arrayPath")) {
            const arrayPath = this.config['arrayPath'].split("."); // lineItem.goals
            const firstKey = arrayPath.splice(0, 1);
            if (firstKey.length >= 0) {
                this.process(this.data[firstKey[0]], arrayPath);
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



    async processSingleData(singleData) {
        let response;
        let processData;
        if (this.config && this.config.hasOwnProperty('api_urls')) {
            const api_urls = this.config['api_urls'];
            // let submitData = this.getDataFromObject(singleData, url)

            const apiURLSequence = [... new Set(api_urls.map(el => el.orderingSequence))];
            await (apiURLSequence.reduce(async (urlFn, urlCount, index) => {
                await urlFn;
                if (urlCount > 1) {
                    let apiOrderingSeqArr = api_urls.filter(el => el && el.orderingSequence && el.orderingSequence === index + 1);
                    apiOrderingSeqArr.forEach(element => {
                        singleData = this.appendAdditionalData(element, singleData);
                        processData = this.getProcessedData(singleData);
                        response = this.createEditWizardData(element, processData, response).then(result => {
                            if ("result" in result) {
                                singleData = this.updateProcessedData(singleData, result, index + 1, api_urls.length);
                                response = response["result"];
                            }
                        });

                    });
                } else {
                    if (urlCount === 1 && api_urls.length >= 1) {
                        singleData = this.appendAdditionalData(api_urls[0], singleData);
                        processData = this.getProcessedData(singleData);
                        response = await this.createEditWizardData(api_urls[0], processData, response);
                        if ("result" in response) {
                            singleData = this.updateProcessedData(singleData, response, index + 1, api_urls.length)
                            response = response["result"]
                        }
                    }
                }
            }, Promise.resolve(0)));
            return singleData;
        }
    }


    async createEditWizardData(metaDataURL, submitFormData, previousResponse) {
        let url;
        submitFormData = this.changeParamForSubmit(this.config, submitFormData)
        if (metaDataURL) {
            if ("parseURL" in metaDataURL && "url" in metaDataURL && metaDataURL["parseURL"] && previousResponse) {
                url = eval(metaDataURL["url"]);
            } else {
                url = metaDataURL["url"];
            }
            if (metaDataURL['checkToBypassAPI']) {
                const data = JSON.parse(sessionStorage.getItem("wizard"));
                let searchKey = metaDataURL['checkToBypassAPI']['key'];
                let mappedKey = metaDataURL['checkToBypassAPI']['mappedKey'];
                if (searchKey && data[searchKey] && typeof (data[searchKey]) === 'object') {
                    if (data[searchKey].hasOwnProperty(mappedKey) && data[searchKey][mappedKey] === metaDataURL['checkToBypassAPI']['value']) {
                        // return without executing targeting API for fixed goal targeting
                        return;
                    }
                }
            }
            let newSubmitFormData = this.getDataFromObject(submitFormData, metaDataURL);

            if (newSubmitFormData && !newSubmitFormData.hasOwnProperty('id')) {
                return await this.apiService.postBaseURL(url, newSubmitFormData).toPromise().then(result => {
                    return { 'status': true, 'result': result };
                }, error => {
                    return { 'status': false, 'result': error };
                });
            } else {
                return await this.apiService.putFormDataBaseURL(url, newSubmitFormData['id'], newSubmitFormData).toPromise().then(result => {
                    return { 'status': true, 'result': result };
                }, error => {
                    return { 'status': false, 'result': error };
                });
            }
        }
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
            statusObject["icon"] = "<span class='icon2-ready' style='font-size: 14px;><span class='path1'></span><span class='path2'></span></span><span class='ml-2 d-color t-10'>Completed</span>";
        } else {
            statusObject["icon"] = "<span class='icon2-failed' style='font-size: 14px;'><span class='path1'></span><span class='path2'></span><span class='path3'></span></span><span class='ml-2 d-color t-10'>Failed</span>";
        }
        singleData = Object.assign(singleData, statusObject);

        setTimeout(() => {
            sessionStorage.setItem("wizard", JSON.stringify(this.data));
            this.dataShare.setBulkUploadDatatableSummaryStatus(true);
        }, 200);
        return singleData;
    }

}