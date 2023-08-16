import { Injectable, Injector } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { startWith } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { Utility } from 'src/app/_helper/utils';
import { UtilsService } from 'src/app/_services/utils.service';

@Injectable({
  providedIn: 'root'
})
export class SimpleBulkOperationService {

  constructor(private fieldCS: FieldControlService,
    private injector: Injector) { }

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
    let isdateRange = false;
    if (form1_date_range && form2_date_range) {
      const [range1Start, range1End] = form1_date_range.split(',').map(date => new Date(date));
      const [range2Start, range2End] = form2_date_range.split(',').map(date => new Date(date));
      isdateRange = (range1Start <= range2End && range2Start <= range1End) ? true : false;
    }
    return isdateRange;
  }

  checkForMatching(arr, curr, prev) {
    return arr.some(el => (curr?.[el]?.['name'] && prev?.[el]?.['name'] && curr[el]['name'] !== prev[el]['name']) || !curr?.[el]?.['name'] || !prev?.[el]?.['name']) ? false : true;
  }

  checkForValidation(values, metaData) {
    let finalPayload = values; let isPayloadHasError = false;
    const validationMeta = metaData?.["checkForValidation"] ?? {};
    if (Array.isArray(values) && values.length > 0 && Object.keys(validationMeta).length > 0) {
      if (validationMeta?.['checkForUniqueValidation']) {
        const meta = validationMeta["checkForUniqueValidation"];
        let inValidIndexArr = [];
        finalPayload = values.reduce((responseArr, curr, index, values) => {
          let currentRow = curr; let isRowInValid = false;
          if (meta?.key && meta.value && curr.hasOwnProperty(meta?.key) && curr?.[meta.key]?.['name'] && meta.value.includes(curr[meta.key]['name'])) {
            if (!inValidIndexArr.includes(index)) {
              const duplicateCheckKeys = meta?.duplicateCheckKeys ?? [];
              values.forEach((value, arrInd) => {
                if (index !== arrInd && !inValidIndexArr.includes(arrInd)) {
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
          if (isRowInValid && meta?.error) {
            isPayloadHasError = true;
            currentRow = { "over_all_errors": [meta.error] };
          }
          responseArr.push(currentRow);
          return responseArr;
        }, []);
      }
      if (validationMeta?.['checkForOverallSum']) {
        const meta = validationMeta["checkForOverallSum"];
        const sumOfArr = values.reduce((total, curr) => total + (!isNaN(curr?.[meta.key]) ? Number(curr[meta.key]) : 0), 0);
        const utilService = this.injector.get(UtilsService);
        const overAllSum = meta?.lookUpKeyForOverAllSum && (meta.lookUpKeyForOverAllSum).includes('__') ? utilService.getValueFromInfiniteDepth(meta.lookUpKeyForOverAllSum, values[0]) : 0;
        if (sumOfArr > overAllSum) {
          isPayloadHasError = true;
          finalPayload = { [meta.lookUpKeyForOverAllSum]: { 'over_all_errors': [meta.error] } };
        }
      }
    }
    return { isPayloadHasError: isPayloadHasError, finalPayload: finalPayload };
  }
}
