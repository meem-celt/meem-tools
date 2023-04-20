import { ChangeDetectorRef, Injectable } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { startWith, combineLatest, debounceTime, lastValueFrom, skip } from 'rxjs';
import { FieldControlService } from '../shared-module/custom-forms/_service/field-control.service';
import { Utility } from '../_helper/utils';
import { ApiService } from './api.service';
import { DataShareService } from './dataShare.service';

@Injectable({
  providedIn: 'root'
})
export class executionPlannerService {

  constructor(private api: ApiService,
    private dataShare: DataShareService,
    private fieldCS: FieldControlService) { }

  executionPlannerLogic(tabConfig, parentFormGroup, extraMeta) {
    if (tabConfig.meta?.getExecutionPlannerRecommendationAPI) {
      this.fetchOrSetExecutionPlannerData(tabConfig.meta.getExecutionPlannerRecommendationAPI, 'recommendationData', parentFormGroup, extraMeta)
    }
    if (tabConfig.meta?.getExecutionPlannerData) {
      this.fetchOrSetExecutionPlannerData(tabConfig.meta.getExecutionPlannerData, 'executionPlannerData', parentFormGroup, extraMeta)
    }
  }

  fetchOrSetExecutionPlannerData(meta, type, parentFormGroup, extraMeta) {
    const lookUpKeys = meta?.lookUpKeys ?? {};
    if (Object.keys(lookUpKeys).length > 0) {
      let lookUpKeysChangeListeners = this.setChangeListener(lookUpKeys, parentFormGroup);
      combineLatest(lookUpKeysChangeListeners).pipe(debounceTime(1000)).subscribe((changes) => {
        if (Object.keys(changes).length === lookUpKeys.length) {
          if (((type === 'recommendationData' && parentFormGroup.touched && parentFormGroup.valid) || type === 'executionPlannerData') && meta?.url) {
            let params = this.setParams(parentFormGroup, meta);
            this.dataShare.setLoaderState({ loading: true });
            const api = meta?.apiType === 'get' ? this.api.getBaseURL(meta.url + this.api.toQueryParams(params)) : this.api.postBaseURL(meta.url , this.api.toQueryParams(params));
            lastValueFrom(api).then(result => {
              if (result?.meta_data && Array.isArray(result?.data)) {
                if (Array.isArray(meta?.updateDataKeys)) {
                  meta.updateDataKeys.forEach(el => {
                    if (parentFormGroup?.controls?.[el] && (result.meta_data?.[el] || !isNaN(result.meta_data[el]))) {
                      parentFormGroup.controls[el].setValue(result.meta_data[el], { emitEvent: false });
                      parentFormGroup.controls[el].disabled();
                      parentFormGroup.controls[el].markAsUntouched();
                    }
                  });
                }
                this.removeNonAssociatedData(extraMeta);
                this.addValues(result.data, extraMeta);
              }
              this.dataShare.setLoaderState({ loading: false });
            }).catch(error => {
              this.removeNonAssociatedData(extraMeta);
              this.dataShare.setLoaderState({ loading: false });
            });
          }
        }
      });
    }
  }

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
      let fields = [...(extraMeta.arrayFormField)];
      this.fieldCS.populateValuesToFormFields(fields, value);
      let fg: FormGroup = this.fieldCS.toFormGroup(fields);
      this.fieldCS.setValueToFormControl(fg, fields, value);
      formArray.push(fg);
    }
  }
}
