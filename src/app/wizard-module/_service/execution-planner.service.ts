import { ChangeDetectorRef, Injectable } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { combineLatest, pairwise, debounceTime, lastValueFrom, Subscription, of } from 'rxjs';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { SimpleBulkOperationService } from './simple-bulk-operation.service';

@Injectable({
  providedIn: 'root'
})
export class ExecutionPlannerService {
  isRecommendationAPIEnable = false;
  reloadSubscription: Subscription;
  parentFormGroup: FormGroup;
  meta = {};
  constructor(private api: ApiService,
    private dataShare: DataShareService,
    private simpleBulkService: SimpleBulkOperationService,
    private cdr: ChangeDetectorRef) {
    this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result === true && this.meta?.['getExecutionDataOnRemove']) {
        const lookUpKey = this.meta['getExecutionDataOnRemove']?.["key"] ?? '';
        if (lookUpKey && this.parentFormGroup?.controls?.[lookUpKey]?.value) {
          const value = this.parentFormGroup.controls[lookUpKey].value;
          this.setValueToParentFormControl(this.parentFormGroup, lookUpKey, value - 1, true, true);
          this.parentFormGroup.markAllAsTouched();
        }
      }
    });
  }

  executionPlannerLogic(tabConfig, parentFormGroup, extraMeta) {
    this.meta = tabConfig.meta ?? {};
    this.parentFormGroup = parentFormGroup;
    if (tabConfig.meta?.getExecutionPlannerRecommendationAPI) {
      this.fetchOrSetExecutionPlannerData(tabConfig.meta.getExecutionPlannerRecommendationAPI, 'recommendationData', parentFormGroup, extraMeta)
    }
    if (tabConfig.meta?.getExecutionPlannerData) {
      this.fetchOrSetExecutionPlannerData(tabConfig.meta.getExecutionPlannerData, 'executionPlannerData', parentFormGroup, extraMeta)
    }
  }

  setWarningsInSecondForm(extraMeta, overALlErrors) {
    if (extraMeta?.secondFormGroup && extraMeta?.arrayField) {
      const formArray = (extraMeta.secondFormGroup.controls[extraMeta.arrayField] as FormArray);
      if (formArray?.['customWarning']) {
        formArray['customWarning'] = [];
      }
      if (Array.isArray(overALlErrors?.[0]?.['over_all_errors'])) {
        formArray['customWarning'] = overALlErrors[0]['over_all_errors'];
        this.cdr.detectChanges();
      }
    }
  }

  setValueToParentFormControl(form, control, value, isEventEmitter, isRecommendationAPIEnable, meta?) {
    if (!form?.controls?.[control]?.value || ((form?.controls?.[control]?.value?.id !== value)
      || (!isNaN(form.controls[control].value) && form.controls[control].value !== value))) {
      form.controls[control].setValue(value, { emitEvent: isEventEmitter });
    }
    isRecommendationAPIEnable || (meta && meta['enableKeysOnUpdate'].includes(control)) ? form.controls[control].enable() : form.controls[control].disable();
    this.isRecommendationAPIEnable = isRecommendationAPIEnable;
  }

  fetchOrSetExecutionPlannerData(meta, type, parentFormGroup, extraMeta) {
    const lookUpKeys = meta?.lookUpKeys ?? {};
    if (Object.keys(lookUpKeys).length > 0) {
      let lookUpKeysChangeListeners = this.simpleBulkService.setChangeListener(lookUpKeys, parentFormGroup);
      combineLatest(lookUpKeysChangeListeners).pipe(pairwise(), debounceTime(1000)).subscribe(([previousValue, currentValue]) => {
        if (Object.keys(currentValue).length === lookUpKeys.length) {
          if (((type === 'recommendationData' && parentFormGroup.touched && parentFormGroup.valid
            && !Object.values(currentValue).some(el => !el)
            && this.isRecommendationAPIEnable) || type === 'executionPlannerData')
            && meta?.url) {
            let params = this.simpleBulkService.setParams(parentFormGroup, meta);
            this.dataShare.setLoaderState({ loading: true });
            const api = meta?.apiType === 'get' ? this.api.getBaseURL(meta.url + this.api.toQueryParams(params)) : this.api.postBaseURL(meta.url, this.api.toQueryParams(params));
            lastValueFrom(api).then(async result => {
              if (result?.meta_data && Array.isArray(result?.data)) {
                if (Array.isArray(meta?.updateDataKeys) && Array.isArray(meta?.['enableKeysOnUpdate'])) {
                  meta.updateDataKeys.forEach(el => {
                    if (parentFormGroup?.controls?.[el] && (result.meta_data?.[el] || !isNaN(result.meta_data[el]))) {
                      const isRecommendationAPIEnable = (!isNaN(result.meta_data[el]) && result.meta_data[el] <= 0) ? true : false;
                      this.setValueToParentFormControl(parentFormGroup, el, result.meta_data[el], false, isRecommendationAPIEnable, meta);
                    } else {
                      const value = (meta['enableKeysOnUpdate'].includes(el) && parentFormGroup?.controls?.[el]?.value) ? parentFormGroup.controls[el].value : '';
                      this.setValueToParentFormControl(parentFormGroup, el, value, false, true);
                    }
                  });
                }
                let overALlErrors = result.data.filter(el => el.hasOwnProperty('over_all_errors'));
                result.data = result.data.filter(el => !el.hasOwnProperty('over_all_errors'));
                if(this.meta?.['isTargetingData']) {
                  result.data = await this.simpleBulkService.getTargetingData(result.data, this.meta['isTargetingData']);
                }
                this.simpleBulkService.removeNonAssociatedData(extraMeta);
                this.simpleBulkService.addValues(result.data, extraMeta);
                this.setWarningsInSecondForm(extraMeta, overALlErrors);
                if (type !== 'recommendationData' && Object.keys(result.meta_data).length === 0 && meta?.['autoPopulateBasedOnRevenueType']) {
                  this.autoPopulateBasedOnRevenueType(parentFormGroup, currentValue, meta['autoPopulateBasedOnRevenueType']);
                }
              }
              this.dataShare.setLoaderState({ loading: false });
            }).catch(error => {
              this.simpleBulkService.removeNonAssociatedData(extraMeta);
              this.dataShare.setLoaderState({ loading: false });
            });
          }
        }
      });
    }
  }

  resetPrimaryDataOnReload(parentFormGroup, externalData, meta) {
    const reloadMetaConfig = meta['resetPrimaryDataOnReload'] ?? {};
    if (reloadMetaConfig?.['lookUpDict'] && !Array.isArray(externalData) && externalData?.hasOwnProperty(reloadMetaConfig['lookUpDict'])) {
      let data = externalData[reloadMetaConfig?.['lookUpDict']];
      let key = reloadMetaConfig?.['key'];
      parentFormGroup.controls[key].setValue('', { emitEvent: false });
      parentFormGroup.controls[key].setValue(data[key]);
    }
  }

  setValueToField(parentFormGroup, field, value) {
    parentFormGroup.controls[field].setValue(value);
    parentFormGroup.controls[field].disable();
  }

  autoPopulateBasedOnRevenueType(parentFormGroup, currentValue, meta) {
    if (parentFormGroup && currentValue?.['entity_identifier']?.["meta_data"]?.["revenue_type"]) {
      let revenue_type = currentValue['entity_identifier']["meta_data"]["revenue_type"];
      revenue_type = currentValue['entity_identifier']?.["is_fixed_lineitem"] ? 'FIXED' : revenue_type;
      if (meta[revenue_type]) {
        Object.keys(meta[revenue_type]).forEach((field, index) => {
          if (parentFormGroup?.controls?.[field]) {
            const type = meta[revenue_type][field].type;
            const value = meta[revenue_type][field].value;
            this.setValueToField(parentFormGroup, field, type === 'byValue' ? value : type === 'byEval' ? Utility.byString(currentValue, value) : '');
          }
          if (index === Object.keys(meta[revenue_type]).length - 1) {
            parentFormGroup.markAsTouched();
          }
        });
      }
    }
  }
}
