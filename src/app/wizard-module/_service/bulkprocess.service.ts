import { ApiService } from "src/app/_services/api.service";

export class BulkService {
    config: any;
    data: any;

    constructor(private apiService: ApiService) {

    }

    process(data, path) {
        if (path.length === 0) {
            if (Array.isArray(data)) {
                this.processSingleData(data);
            }
        } else {
            const key = path.splice(0, 1);
            this.process(data[key], key);
        }
    }


    processData(config, data) {
        this.data = data;
        this.config = config;
        if (this.config && this.config.hasOwnProperty("arrayPath")) {
            const arrayPath = this.config['arrayPath'].split("."); // lineItem.goals
            const firstKey = arrayPath.splice(0, 1);
            this.process(this.data[firstKey], arrayPath);
        }
    }

    getDataFromObject(singleData, dataConfig) {
        let localData;
        if (singleData && dataConfig) {
            let excludingKeysFromJSON = dataConfig['exlcudeKeys'];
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
                  response = this.createEditWizardData(element, singleData, response);
                });
              } else {
                if(urlCount === 1) {
                  response = await this.createEditWizardData(api_urls[0], singleData, response);
                }
              }
            }, Promise.resolve(0)));
            return response;
        }
    }


      async createEditWizardData(metaDataURL, submitFormData, previousResponse) {
        if (metaDataURL) {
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
                  await this.apiService.postBaseURL(metaDataURL['url'], newSubmitFormData).toPromise().then(result => {
                    return {'status': true, 'result': result};
                  }, error => {
                      return {'status': false, 'result': error}
                  });
              } else if (newSubmitFormData ) {
                await this.apiService.putFormDataBaseURL(metaDataURL['url'], previousResponse['id'], newSubmitFormData).toPromise().then(result => {
                    return {'status': true, 'result': result};
                  }, error => {
                      return {'status': false, 'result': error}
                  });
              }
          } 
        }
      }

}