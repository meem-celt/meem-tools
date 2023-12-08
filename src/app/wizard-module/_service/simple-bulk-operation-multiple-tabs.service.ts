import { EventEmitter, Injectable } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { combineLatest, pairwise, debounceTime, lastValueFrom, forkJoin, Observable, catchError, Subscription } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { MetricService } from 'src/app/_services/metric.service';
import { SimpleBulkOperationService } from './simple-bulk-operation.service';
import { Utility } from 'src/app/_helper/utils';

@Injectable({
  providedIn: 'root'
})
export class SimpleBulkOperationServiceMultipleTabs {
  parentFormGroup: FormGroup;
  meta = {};
  subscription: Subscription;
  currentTabConfig;
  changeTabOnReset: EventEmitter<boolean> = new EventEmitter();
  metaDataConfigData: EventEmitter<{}> = new EventEmitter();
  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private simpleBulkService: SimpleBulkOperationService,
    private dataShare: DataShareService,
    private metricService: MetricService) { }

  async setArrayFormGroup(name, arrayField) {
    const formName = name + '_' + arrayField;
    let arrayFormField = [];
    await lastValueFrom(this.api.getFormGroupConfiguration(formName)).then((result: any) => {
      if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
        arrayFormField = this.fieldCS.toExistingFormFieldObjects(arrayFormField, result['results'][0]['fields']);
        return arrayFormField;
      }
    });
    return arrayFormField;
  }

  updateFormOnTabSwitch(tabConfig, parentFormGroup) {
    if (tabConfig?.meta?.['updateFormOnTabSwitch']?.key && parentFormGroup.controls?.[tabConfig.meta['updateFormOnTabSwitch'].key]) {
      parentFormGroup.controls[tabConfig.meta['updateFormOnTabSwitch'].key].updateValueAndValidity({ onlySelf: false, emitEvent: true });
    }
  }

  getSummaryWidgetData(meta) {
    const summaryWidgetMeta = meta.summaryWidget ?? {};
    if (summaryWidgetMeta.url) {
      let formData = this.parentFormGroup.getRawValue() ?? {};
      let overAllParams = {};
      if (summaryWidgetMeta?.isReportApi?.reportParams) {
        if (meta?.getExecutionPlannerUDGoalsRecommendationAPI && formData?.lineItem && Array.isArray(formData.lineItem)) {
          formData['startDate'] = Utility.getMinOrMaxDate(formData.lineItem, 'startDate', 'min');
          let overAllGoals = [];
          formData.lineItem.map(({ goals }) => overAllGoals = [...overAllGoals, ...goals]).flat();
          const finalData = overAllGoals.length > 0 ? [...overAllGoals, ...formData.lineItem] : formData.lineItem;
          formData['endDate'] =  Utility.getMinOrMaxDate(finalData, 'endDate', 'max');
        }
        formData = summaryWidgetMeta?.isReportApi.setReportDataByEval ? eval(summaryWidgetMeta.isReportApi.setReportDataByEval) : formData;
        overAllParams = this.metricService.setParams(summaryWidgetMeta.isReportApi.reportParams, formData);
        overAllParams['reports'].forEach(report => {
          if (Array.isArray(report?.report_parameters?.dimension_filters?.[0]?.filters) && Array.isArray(report?.report_parameters?.includeFilters)) {
            let finalFilters = report.report_parameters.dimension_filters[0].filters.filter(el => report.report_parameters.includeFilters.includes(el.field));
            report.report_parameters.dimension_filters[0].filters = finalFilters;
          }
        });
      }
      this.api.postBaseURL(summaryWidgetMeta.url, overAllParams).subscribe({
        next: result => {
          this.metaDataConfigData.emit(Array.isArray(result) ? result[0] : result);
        }, error: error => {
          this.metaDataConfigData.emit({});
        }
      });
    }
  }

  executionPlannerLogicForUDGoals(tabConfig, parentFormGroup, extraMeta) {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this.meta = tabConfig.meta ?? {};
    this.parentFormGroup = parentFormGroup;
    this.currentTabConfig = tabConfig;
    if (tabConfig.meta?.getExecutionPlannerUDGoalsRecommendationAPI) {
      this.fetchOrSetDataBasedOnListenerValue(tabConfig.meta.getExecutionPlannerUDGoalsRecommendationAPI, 'recommendationData', parentFormGroup, extraMeta);
      this.updateFormOnTabSwitch(tabConfig, parentFormGroup);
    }
  }

  fetchOrSetDataBasedOnListenerValue(meta, type, parentFormGroup, extraMeta) {
    const lookUpKeys = meta?.lookUpKeys ?? {};
    if (Object.keys(lookUpKeys).length > 0) {
      let lookUpKeysChangeListeners = this.simpleBulkService.setChangeListener(lookUpKeys, parentFormGroup);
      this.subscription = combineLatest(lookUpKeysChangeListeners).pipe(pairwise(), debounceTime(1000)).subscribe(([previousValue, currentValue]: any) => {
        if (Object.keys(currentValue).length === lookUpKeys.length) {
          if (parentFormGroup.valid && !Object.values(currentValue).some(el => !el) && meta?.url) {
            let params = {};
            params = this.simpleBulkService.setParams(parentFormGroup, meta);
            this.dataShare.setLoaderState({ loading: true });
            this.getSummaryWidgetData(this.currentTabConfig.meta);
            const api = meta?.apiType === 'get' ? this.api.getBaseURL(meta.url + this.api.toQueryParams(params)) : this.api.postBaseURL(meta.url, this.api.toQueryParams(params));
            lastValueFrom(api).then(async result => {
              let finalResult = [];
              let overALlErrors = {}
              if (result.data) {
                overALlErrors = result.data.filter(el => el.hasOwnProperty('over_all_errors'));
                finalResult = result.data.filter(el => !el.hasOwnProperty('over_all_errors'));
              }
              if (Array.isArray(result)) {
                finalResult = result;
                if(this.meta?.['isTargetingData']) {
                  finalResult = await this.simpleBulkService.getTargetingData(finalResult, this.meta['isTargetingData']);
                }
              }
              if (this.meta?.['switchTabOnInitialLoad'] && Object.keys(finalResult).length === 0) {
                this.changeTabOnReset.emit(true);
              }
              this.simpleBulkService.removeNonAssociatedData(extraMeta);
              this.simpleBulkService.addValues(finalResult, extraMeta);
              this.setWarningsInSecondForm(extraMeta, overALlErrors);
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

  getChangeTabOnReset() {
    return this.changeTabOnReset;
  }

  getMetaDataConfigData() {
    return this.metaDataConfigData;
  }

}
