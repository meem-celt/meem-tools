import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { SimpleBulkOperationService } from './simple-bulk-operation.service';

@Injectable({
  providedIn: 'root'
})
export class WizardBulkOperationService {
  parentFormGroup: FormGroup;
  meta = {};
  constructor(private api: ApiService, private fieldCS: FieldControlService, private simpleBulkService: SimpleBulkOperationService) { }

  setArrayFormGroup(name, arrayField, arrayFormField) {
    const formName = name + '_' + arrayField;
    this.api.getFormGroupConfiguration(formName).subscribe((result: any) => {
      if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
        arrayFormField = this.fieldCS.toExistingFormFieldObjects(arrayFormField, result['results'][0]['fields']);
      }
    });
  }

  executionPlannerLogicForUDGoals(tabConfig, parentFormGroup, extraMeta) {
    this.meta = tabConfig.meta ?? {};
    this.parentFormGroup = parentFormGroup;
    let results = { "meta_data": {}, "data": [] };
    if (extraMeta.formName === 'executionPlannerWithExistingUDGoals') {
      results = { "meta_data": {}, "data": [{ "object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825 }, { "object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825 }, { "object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825 }, { "object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825 }, { "object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825 }, { "object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825 }] };
      let overALlErrors = results.data.filter(el => el.hasOwnProperty('over_all_errors'));
      results.data = results.data.filter(el => !el.hasOwnProperty('over_all_errors'));
    } else {
      results = { "meta_data": {}, "data": [{ "object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825 }, { "object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825 }, { "object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825 }, { "object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825 }] }
      let overALlErrors = results.data.filter(el => el.hasOwnProperty('over_all_errors'));
      results.data = results.data.filter(el => !el.hasOwnProperty('over_all_errors'));
    }
    this.simpleBulkService.removeNonAssociatedData(extraMeta);
    this.simpleBulkService.addValues(results.data, extraMeta);
    // if (tabConfig.meta?.getExecutionPlannerRecommendationAPI) {
    //   //this.fetchOrSetExecutionPlannerData(tabConfig.meta.getExecutionPlannerRecommendationAPI, 'recommendationData', parentFormGroup, extraMeta)
    // }
    // if (tabConfig.meta?.getExecutionPlannerData) {
    //   //this.fetchOrSetExecutionPlannerData(tabConfig.meta.getExecutionPlannerData, 'executionPlannerData', parentFormGroup, extraMeta)
    // }
  }
}
