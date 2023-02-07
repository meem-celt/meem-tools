import { Component } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { Utility } from 'src/app/_helper/utils';
import { BaseInputField } from '../custom-forms/base-input.field';

@Component({
  selector: 'parent-app',
  template: ''
})
export class ParentComponent {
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

  checkMinMaxValidation(fields: BaseInputField<any>, form: UntypedFormGroup, editValue: string[], minDate: Date, maxDate: Date) {
    let dateRange = form.controls[fields.key].value;
    if (dateRange) {
      let startDate = new Date(dateRange[0]);
      let endDate = new Date(dateRange[1]);
      let editStartDate = null;
      let editEndDate = null;
      if (editValue) {
        editStartDate = new Date(editValue[0]);
        editEndDate = new Date(editValue[1]);
      }
      if (minDate && minDate > startDate && (!editStartDate || editStartDate != startDate)) {
        form.setErrors({ 'customError': 'Start date cannot be before ' + minDate.toISOString().split('T')[0] + (editStartDate ? ' except ' + editStartDate.toISOString().split('T')[0] : '') });
        form.controls[fields.key].setErrors({ 'customError': 'Start date cannot be before ' + minDate.toISOString().split('T')[0] + (editStartDate ? ' except ' + editStartDate.toISOString().split('T')[0] : '') });
        return;
      }
      if (maxDate && maxDate < endDate && (!editEndDate || editEndDate != endDate)) {
        form.setErrors({ 'customError': 'End date cannot be after ' + maxDate.toISOString().split('T')[0] + (editEndDate ? ' except ' + editEndDate.toISOString().split('T')[0] : '') });
        form.controls[fields.key].setErrors({ 'customError': 'End date cannot be after ' + maxDate.toISOString().split('T')[0] + (editEndDate ? ' except ' + editEndDate.toISOString().split('T')[0] : '') });
        return;
      }
      form.setErrors(null);
      form.controls[fields.key].setErrors(null);
    }
  }
}
