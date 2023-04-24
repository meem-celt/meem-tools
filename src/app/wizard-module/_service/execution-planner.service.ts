import { Injectable } from '@angular/core';
import { FormArray } from '@angular/forms';
import { combineLatest, pairwise, debounceTime, lastValueFrom } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { SimpleBulkOperationService } from './simple-bulk-operation.service';

@Injectable({
  providedIn: 'root'
})
export class ExecutionPlannerService {
  isRecommendationAPIEnable = false;
  constructor(private api: ApiService,
    private dataShare: DataShareService,
    private simpleBulkService: SimpleBulkOperationService) { }

  executionPlannerLogic(tabConfig, parentFormGroup, extraMeta) {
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
      }
    }
  }

  fetchOrSetExecutionPlannerData(meta, type, parentFormGroup, extraMeta) {
    const lookUpKeys = meta?.lookUpKeys ?? {};
    if (Object.keys(lookUpKeys).length > 0) {
      let lookUpKeysChangeListeners = this.simpleBulkService.setChangeListener(lookUpKeys, parentFormGroup);
      combineLatest(lookUpKeysChangeListeners).pipe(pairwise(), debounceTime(1000)).subscribe(([previousValue, currentValue]) => {
        if (Object.keys(currentValue).length === lookUpKeys.length) {
          if (((type === 'recommendationData' && parentFormGroup.touched && parentFormGroup.valid
            && Object.entries(previousValue).toString() !== Object.entries(currentValue).toString()
            && this.isRecommendationAPIEnable) || type === 'executionPlannerData')
            && meta?.url) {
            let params = this.simpleBulkService.setParams(parentFormGroup, meta);
            this.dataShare.setLoaderState({ loading: true });
            const api = meta?.apiType === 'get' ? this.api.getBaseURL(meta.url + this.api.toQueryParams(params)) : this.api.postBaseURL(meta.url, this.api.toQueryParams(params));
            lastValueFrom(api).then(result => {
              if (result?.meta_data && Array.isArray(result?.data)) {
                if (Array.isArray(meta?.updateDataKeys)) {
                  meta.updateDataKeys.forEach(el => {
                    if (parentFormGroup?.controls?.[el] && (result.meta_data?.[el] || !isNaN(result.meta_data[el]))) {
                      parentFormGroup.controls[el].setValue(result.meta_data[el], { emitEvent: false });
                      parentFormGroup.controls[el].disable();
                      this.isRecommendationAPIEnable = false;
                    } else {
                      parentFormGroup.controls[el].setValue('', { emitEvent: false });
                      parentFormGroup.controls[el].enable();
                      this.isRecommendationAPIEnable = true;
                    }
                  });
                }
                let overALlErrors = result.data.filter(el => el.hasOwnProperty('over_all_errors'));
                result.data = result.data.filter(el => !el.hasOwnProperty('over_all_errors'));
                this.simpleBulkService.removeNonAssociatedData(extraMeta);
                this.simpleBulkService.addValues(result.data, extraMeta);
                this.setWarningsInSecondForm(extraMeta, overALlErrors);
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
}
