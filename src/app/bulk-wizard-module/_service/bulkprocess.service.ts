import { storage } from "firebase";
import { Utility } from "src/app/_helper/utils";
import { ApiService } from "src/app/_services/api.service";

export class BulkService {
    config: any;
    data: any;

    constructor(private apiService: ApiService) {

    }

  process(data, path) {
    if (path.length === 0) {
      if (Array.isArray(data)) {
        data.forEach(element => {
          
          this.processSingleData(element);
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


  processData(config, data) {
      this.data = data;
      this.config = config;
      if (this.config && this.config.hasOwnProperty("arrayPath")) {
          const arrayPath = this.config['arrayPath'].split("."); // lineItem.goals
          const firstKey = arrayPath.splice(0, 1);
          if (firstKey.length >= 0){
            this.process(this.data[firstKey[0]], arrayPath);
          } 
      }
  }

    getDataFromObject(singleData, dataConfig) {
        let localData;
        if (singleData && dataConfig) {
            let excludingKeysFromJSON = dataConfig['excludeKeys'];
            let includingKeysFromJSON = dataConfig['inlcudeKeys'];
            // let isTargetingComponent = dataConfig['isTargetingComponent'];
            if (excludingKeysFromJSON && Array.isArray(excludingKeysFromJSON)) {
                localData = Object.entries(singleData).filter(entery => !excludingKeysFromJSON.includes(entery[0])).reduce((accum, [k, v]) => { accum[k] = v; return accum; }, {});
            }
            if (includingKeysFromJSON && Array.isArray(includingKeysFromJSON)) {
                localData = Object.entries(singleData).filter(entery => includingKeysFromJSON.includes(entery[0])).reduce((accum, [k, v]) => { accum[k] = v; return accum; }, {});
                // if (isTargetingComponent) {
                //     newSubmitFormData = newSubmitFormData['targetingJSON'];
                // }
            }
        }

        return localData
    }



    async processSingleData(singleData) {
        let response;
        if (this.config && this.config.hasOwnProperty('api_urls')) {
            const api_urls = this.config['api_urls'];
            // let submitData = this.getDataFromObject(singleData, url)

            const apiURLSequence = [... new Set(api_urls.map(el => el.orderingSequence))];
            await (apiURLSequence.reduce(async (urlFn, urlCount, index) => {
              await urlFn;
              if(urlCount > 1) {
                let apiOrderingSeqArr = api_urls.filter(el => el && el.orderingSequence && el.orderingSequence === index+1);
                apiOrderingSeqArr.forEach(element => {
                  singleData = this.appendAdditionalData(element, singleData);
                  response = this.createEditWizardData(element, singleData, response);
                  if("result" in response){
                    response = response["result"]
                  }
                });
              } else {
                if (urlCount === 1) {
                  singleData = this.appendAdditionalData(api_urls[0], singleData);
                  response = await this.createEditWizardData(api_urls[0], singleData, response);
                  if("result" in response){
                    response = response["result"]
                  }
                }
              }
            }, Promise.resolve(0)));
            return response;
        }
    }


      async createEditWizardData(metaDataURL, submitFormData, previousResponse) {
        if (metaDataURL) {
          if("parseURL" in metaDataURL && "url" in metaDataURL && metaDataURL["parseURL"]){
              metaDataURL["url"] = eval(metaDataURL["url"]);
          }
          if(metaDataURL['checkToBypassAPI']) {
            const data = JSON.parse(sessionStorage.getItem("wizard"));
            let searchKey = metaDataURL['checkToBypassAPI']['key'];
            let mappedKey = metaDataURL['checkToBypassAPI']['mappedKey'];
            if(searchKey && data[searchKey] && typeof(data[searchKey]) === 'object') {
              if(data[searchKey].hasOwnProperty(mappedKey) && data[searchKey][mappedKey] === metaDataURL['checkToBypassAPI']['value']) {
                // return without executing targeting API for fixed goal targeting
                return;
              }
            }
          }
          let newSubmitFormData = this.getDataFromObject(submitFormData, metaDataURL);

          if (newSubmitFormData) {
              if (newSubmitFormData) {
                  return await this.apiService.postBaseURL(metaDataURL['url'], newSubmitFormData).toPromise().then(result => {
                      return {'status': true, 'result': result};
                  }, error => {
                      return {'status': false, 'result': error};
                  });
              } else if (newSubmitFormData ) {
                return await this.apiService.putFormDataBaseURL(metaDataURL['url'], previousResponse['id'], newSubmitFormData).toPromise().then(result => {
                      return {'status': true, 'result': result};
                  }, error => {
                      return {'status': false, 'result': error};
                  });
              }
          } 
        }
      }

  appendAdditionalData(config, data: any) {
    if (config && config.hasOwnProperty('appendKeysFromStorage')) {
      let fieldsConfig = config['appendKeysFromStorage']
      let resultData = {}
      let value;
      fieldsConfig.forEach(element => {
        if (element && "storageType" in element && "storageKey" in element && "drilldown_key" in element && "data_key" in element)
          value = Utility.fetchFieldValueFromStorage(element["drilldown_key"], element["storageKey"], element["storageType"])

        resultData = Object.assign(resultData, {[element["data_key"]]: value})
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

}