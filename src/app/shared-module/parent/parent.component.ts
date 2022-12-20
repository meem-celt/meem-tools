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
        if (form.controls?.[lookUpKey]?.value && form.controls[lookUpKey].value.toString() == lookUpValue) {
          if (fields.metaData['disableBasedOnOtherFieldValues']['disableOnUpdate']) {
            form.controls[fields.key].disable();
            fields.disabled = true;
          }
        } else {
          form.controls[fields.key].enable();
          fields.disabled = false;
        }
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
          } else if (value == fieldValue) {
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
}
