import { ChangeDetectorRef, Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { combineLatest, pairwise, debounceTime, lastValueFrom, forkJoin, Observable, catchError, Subscription } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { SimpleBulkOperationService } from './simple-bulk-operation.service';

@Injectable({
  providedIn: 'root'
})
export class SimpleBulkOperationServiceMultipleTabs {
  parentFormGroup: FormGroup;
  meta = {};
  subscription: Subscription;
  metaDataConfigData = {};
  constructor(private api: ApiService, 
    private fieldCS: FieldControlService, 
    private simpleBulkService: SimpleBulkOperationService, 
    private dataShare: DataShareService) { }

  setArrayFormGroup(name, arrayField, arrayFormField) {
    const formName = name + '_' + arrayField;
    this.api.getFormGroupConfiguration(formName).subscribe((result: any) => {
      if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
        arrayFormField = this.fieldCS.toExistingFormFieldObjects(arrayFormField, result['results'][0]['fields']);
      }
    });
  }

  executionPlannerLogicForUDGoals(tabConfig, parentFormGroup, extraMeta, metaDataConfigData?) {
    if(this.subscription) {
      this.subscription.unsubscribe();
    }
    this.meta = tabConfig.meta ?? {};
    this.parentFormGroup = parentFormGroup;
    if (tabConfig.meta?.getExecutionPlannerUDGoalsRecommendationAPI) {
      this.fetchOrSetExecutionPlannerDataForUDGoals(tabConfig.meta.getExecutionPlannerUDGoalsRecommendationAPI, 'recommendationData', parentFormGroup, extraMeta, metaDataConfigData);
      if(tabConfig?.meta?.['updateFormOnTabSwitch']?.key && parentFormGroup.controls?.[tabConfig.meta['updateFormOnTabSwitch'].key]) {
        parentFormGroup.controls[parentFormGroup.controls[tabConfig.meta['updateFormOnTabSwitch'].key]].updateValueAndValidity({ onlySelf: false, emitEvent: true });
      }
    }
  }

  fetchOrSetExecutionPlannerDataForUDGoals(meta, type, parentFormGroup, extraMeta, metaDataConfigData?) {
    const lookUpKeys = meta?.lookUpKeys ?? {};
    if (Object.keys(lookUpKeys).length > 0) {
      let lookUpKeysChangeListeners = this.simpleBulkService.setChangeListener(lookUpKeys, parentFormGroup);
      this.subscription = combineLatest(lookUpKeysChangeListeners).pipe(pairwise(), debounceTime(1000)).subscribe(([previousValue, currentValue] : any) => {
        if (Object.keys(currentValue).length === lookUpKeys.length) {
          if (parentFormGroup.valid && !Object.values(currentValue).some(el => !el) && meta?.url) {
            let params = {}
            if(meta.url.includes('goalOptions__name')) {
              if(currentValue['lineItem'] && Array.isArray(currentValue?.['lineItem'])) {
                if(currentValue?.['lineItem']?.[0].hasOwnProperty('id')) {
                  let x = currentValue['lineItem'].map(el => el.id);
                  params['lineItem__in'] = x;
                } else {
                  params['lineItem__in'] = currentValue?.['lineItem'];
                }
              }
            } else {
              params = this.simpleBulkService.setParams(parentFormGroup, meta);
            }
            this.dataShare.setLoaderState({ loading: true });
            const api = meta?.apiType === 'get' ? this.api.getBaseURL(meta.url + this.api.toQueryParams(params)) : this.api.postBaseURL(meta.url, this.api.toQueryParams(params));
            lastValueFrom(api).then(result => {
              let finalResult = [];
              if(result.data) {
                let overALlErrors = result.data.filter(el => el.hasOwnProperty('over_all_errors'));
                finalResult = result.data.filter(el => !el.hasOwnProperty('over_all_errors'));
              }
              if(result.results) {
                finalResult = result.results;
              }
              if(result.meta_data) {
                extraMeta.metaDataConfigData = result.meta_data;
              }
              this.simpleBulkService.removeNonAssociatedData(extraMeta);
              this.simpleBulkService.addValues(finalResult, extraMeta);
              this.dataShare.setLoaderState({ loading: false });
            }, err => {
              this.simpleBulkService.removeNonAssociatedData(extraMeta);
              this.dataShare.setLoaderState({ loading: false });
            });
          }
        }
      });
    }    
  }
}
