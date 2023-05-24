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
      let id = [];
      let parentData = sessionStorage.getItem('wizard') ? JSON.parse(sessionStorage.getItem('wizard')) : null;
      if (parentData?.['data']) {
        id = parentData['data'].map(el => el.id);
        sessionStorage.removeItem('wizard');
      }
      if (id.length) {
        for (let i = id.length - 1; i >= 0; i--) {
          const index = formArray.value.findIndex(el => el.id === id[i]);
          formArray.removeAt(index);
        }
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
      formArray.push(fg);
    }
  }
}
