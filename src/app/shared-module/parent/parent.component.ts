import { Component } from '@angular/core';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'parent-app',
  template: ''
})
export class ParentComponent {
  isDisabled = false;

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

      lookUpKey = Array.isArray(lookUpKey) ? lookUpKey : [lookUpKey];
      lookUpValue = Array.isArray(lookUpValue) ? lookUpValue : [lookUpValue];
      let isDisabled: boolean = false;

      lookUpKey.forEach((key, index) => {
        if (form && form.controls && form.controls.hasOwnProperty(key)) {
          
          form.controls[key].valueChanges.subscribe((value) => {
            if (form.controls[key].value && form.controls[key].value.toString() == lookUpValue[index]) {
              if (fields.metaData['disableBasedOnOtherFieldValues']['disableOnUpdate']) {
                form.controls[fields.key].disable();
                fields.disabled = true;
              }
            } else {
              form.controls[fields.key].enable();
              fields.disabled = false;
            }
            value = value && value.hasOwnProperty('name') ? value['name'] : value;
            if(fields.metaData['disableBasedOnOtherFieldValues']['setName'] && fields.metaData['disableBasedOnOtherFieldValues']['appendText']){
              form.controls[fields.key].setValue(Utility.addUniqueName(value, fields.metaData['disableBasedOnOtherFieldValues']['appendText']))
            }
            if (value === lookUpValue[index]) {
              form.controls[fields.key].reset();
              if (fields.metaData['disableBasedOnOtherFieldValues']['value']) {
                const value = fields.metaData['disableBasedOnOtherFieldValues']['value'];
                form.controls[fields.key].setValue(value);
              }
              if (fields.metaData['disableBasedOnOtherFieldValues']['disableOnUpdate']) {
                form.controls[fields.key].disable();
                form.controls[fields.key].markAsDirty();
                isDisabled = true;
              }
            } else {
              if (!isDisabled || form.controls[fields.key].disabled) {
                form.controls[fields.key].enable();
              }
            }
          });
        }
      })
    }
  }
}