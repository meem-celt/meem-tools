import { Component } from '@angular/core';

@Component({
  selector: 'parent-app',
  template: ''
})
export class ParentComponent {

  constructor() { }

  getAppendedData(results, appendingData) {
    if (results && appendingData.hasOwnProperty('parentField') && appendingData.hasOwnProperty('field')) {
      results.map(x => x.name = x[appendingData['parentField']] && x[appendingData['parentField']][appendingData['field']] ? x[appendingData['parentField']][appendingData['field']] + ' - ' + x['name'] : x['name']);
    } else if (results && !appendingData.hasOwnProperty('parentField') && appendingData.hasOwnProperty('field')) {
      results.map(x => x.name = x[appendingData['field']] ? x[appendingData['field']] + ' - ' + x['name'] : x['name']);
    }
    return results;
  }

  setDisableBasedOnOtherFields(fields, form) {
    if (fields && fields.metaData && fields.metaData['disableBasedOnOtherFieldValues']) {
      let lookUpKey = fields.metaData['disableBasedOnOtherFieldValues']['lookUpKey'];
      let lookUpValue = fields.metaData['disableBasedOnOtherFieldValues']['lookUpValue'];
      let fieldValue;
      if (form && form.controls && form.controls.hasOwnProperty(lookUpKey)) {
        form.controls[lookUpKey].valueChanges.subscribe((value) => {
          if (Array.isArray(lookUpValue)) {
            let index = lookUpValue.findIndex(ele => ele == value['name']);
            fieldValue = index > -1 ? lookUpValue[index] : false;
          } else {
            fieldValue = lookUpValue;
          }
          if (value && value.hasOwnProperty('name') && value['name'] === fieldValue) {
            if (fields.metaData['disableBasedOnOtherFieldValues']['value']) {
              const value = fields.metaData['disableBasedOnOtherFieldValues']['value'];
              form.controls[fields.key].setValue(value);
            }
            if (fields.metaData['disableBasedOnOtherFieldValues']['disableOnUpdate']) {
              form.controls[fields.key].disable();
            }
          } else {
            form.controls[fields.key].enable();
          }
        });
      }
    }
  }

  setUrlDynamically(fields: any) {
    let lookUp = fields?.metaData?.lookUp;
    let url = fields.url;
    if (lookUp && lookUp['setUrlDynamically']) {
      switch (lookUp['type']) {
        case 'sessionStorage':
          const sessionStorageKey = lookUp.hasOwnProperty('wizardLookSessionStorageKey') ? lookUp['wizardLookSessionStorageKey'] : 'wizard';
          if (sessionStorage.getItem(sessionStorageKey)) {
            let wizard = JSON.parse(sessionStorage.getItem(sessionStorageKey));
            let id = lookUp?.lookUpNoId ? wizard[lookUp['wizardLookUpKey']] : wizard[lookUp['wizardLookUpKey']]['id'];
            url = url + lookUp['wizardLookUpParamKey'] + '=' + id + '&';
          }
          fields.url = url;
          break;
      }
    }
  }
}
