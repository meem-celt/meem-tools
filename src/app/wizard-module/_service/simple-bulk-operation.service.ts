import { Injectable } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { startWith } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { Utility } from 'src/app/_helper/utils';

@Injectable({
  providedIn: 'root'
})
export class SimpleBulkOperationService {

  constructor(private fieldCS: FieldControlService) { }

  setChangeListener(lookUpKeys, formGroup) {
    let lookUpKeysChangeListeners = {};
    lookUpKeys.forEach((field: string) => {
      if (field && formGroup?.controls?.[field]) {
        lookUpKeysChangeListeners[field] = formGroup.controls[field].valueChanges.pipe(startWith(formGroup.controls[field].value));
      }
    });
    return lookUpKeysChangeListeners;
  }

  setParams(formGroup, meta) {
    let getParams = {};
    Object.keys(formGroup.getRawValue()).forEach(key => {
      getParams[key] = this.fieldCS.getProcessedData(formGroup.getRawValue()[key]);
    });
    if (meta?.paramMapping) {
      getParams = Utility.renameKeyWithNewName(meta.paramMapping, getParams);
    }
    return getParams;
  }

  removeNonAssociatedData(extraMeta) {
    if (extraMeta?.secondFormGroup && extraMeta?.arrayField) {
      const formArray = (extraMeta.secondFormGroup.controls[extraMeta.arrayField] as FormArray);
      if (formArray) {
        formArray.clear();
      }
      let parentData = sessionStorage.getItem('wizard') ? JSON.parse(sessionStorage.getItem('wizard')) : null;
      if (parentData?.['data']) {
        sessionStorage.removeItem('wizard');
      }
    }
  }

  addValues(values, extraMeta) {
    for (let i = 0; i < values.length; i++) {
      this.addFgToFormArray(values[i], extraMeta);
    }
  }

  addFgToFormArray(value, extraMeta) {
    if (extraMeta?.secondFormGroup && extraMeta?.arrayField && extraMeta?.arrayFormField) {
      const formArray = (extraMeta.secondFormGroup.controls[extraMeta.arrayField] as FormArray);
      let fields = JSON.parse(JSON.stringify((extraMeta.arrayFormField)));
      this.fieldCS.populateValuesToFormFields(fields, value);
      let fg: FormGroup = this.fieldCS.toFormGroup(fields);
      this.fieldCS.setValueToFormControl(fg, fields, value);
      if(formArray) {
        formArray.push(fg);
      }
    }
  }

  isdateRange(form1_date_range, form2_date_range) {
    const [range1Start, range1End] = form1_date_range.split(',').map(date => new Date(date));
    const [range2Start, range2End] = form2_date_range.split(',').map(date => new Date(date));
    return (range1Start <= range2End && range2Start <= range1End) ? true : false;
  }

  checkForMatching(arr, curr, prev) {
    let isValid = false;
    arr.forEach(el => isValid = curr?.[el]?.['name'] === prev?.[el]?.['name'] ? true : false);
    return isValid;
  }

  checkForValidation(values, metaData) {
    metaData["checkForValidation"] = {
      "type" : "uniqueCheck",
      "key" : "revenue_type",
      "value" : ["CPD","CPM"],
      "duplicateCheckKeys": [
        "event",
        "page",
        "property",
        "revenue_type"
      ],
      "checkForDuplicateDates" : true,
      "checkForUniqueValidation" : true
    }
    if (Array.isArray(values) && values.length > 0 && metaData?.["checkForValidation"]) {
      const meta = metaData["checkForValidation"];
      if(meta?.['checkForUniqueValidation']) {
        let inValidIndexArr = [];
        let finalResponse = values.reduce((responseArr, curr, index, values) => {
          let currentRow = curr;
          let isRowInValid = false;
          if(meta?.key && meta.value && curr.hasOwnProperty(meta?.key) && curr?.[meta.key]?.['name'] && meta.value.includes(curr[meta.key]['name']) ) {
            if (!inValidIndexArr.includes(index)) {
              const duplicateCheckKeys = meta?.duplicateCheckKeys ?? [];
              values.forEach((value, arrInd) => {
                if (index !== arrInd && !inValidIndexArr.includes(arrInd)) {
                  console.log(this.checkForMatching(duplicateCheckKeys, curr, value) , this.isdateRange(curr.date_range, value.date_range))
                  const isInValid = this.checkForMatching(duplicateCheckKeys, curr, value) && this.isdateRange(curr.date_range, value.date_range);
                  if (isInValid) {
                    isRowInValid = true;
                    !inValidIndexArr.includes(index) ? inValidIndexArr.push(index) : '';
                    !inValidIndexArr.includes(arrInd) ? inValidIndexArr.push(arrInd) : '';
                  }
                }
              });
            } else {
              isRowInValid = true;
            }
          }
          if (isRowInValid) {
            currentRow = { "over_all_errors": ["A brand can only book 1 slot for a given date and property"] };
          }
          responseArr.push(currentRow);
          return responseArr;
        }, []);

      console.log(inValidIndexArr)
      console.log(finalResponse)
      }

    }
  }
}
