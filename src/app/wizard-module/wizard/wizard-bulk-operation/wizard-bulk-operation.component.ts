import { ChangeDetectorRef, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { ExecutionPlannerService } from '../../_service/execution-planner.service';
import { SimpleBulkOperationService } from '../../_service/simple-bulk-operation.service';
import { WizardBulkOperationService } from '../../_service/wizard-bulk-operation.service';

@Component({
  selector: 'wizard-bulk-operation',
  templateUrl: './wizard-bulk-operation.component.html',
  styleUrls: ['./wizard-bulk-operation.component.scss']
})
export class WizardBulkOperationComponent {
  @Output() valueUpdated = new EventEmitter<boolean>();
  @Output() isFormValid = new EventEmitter<boolean>();
  @Output() outputFormListener = new EventEmitter<boolean>();
  @Input() id: number;
  @Input() submit: number;
  @Input() submitWithoutErrorField: number;
  @Input() sessionStorageUpdate: number;
  @Input() loaderPosition: number;
  @Input() summary: boolean;
  @Input() reset: number;
  @Input() tabConfig: any;
  @Input() externalData: any;
  @Input() errorResponseAfterSubmit: any
  formName: string;
  primaryFormName: string;
  formConfiguration: any;
  changeListnerSubscriberForText: Subscription;
  parentFormGroup: FormGroup;
  secondFormGroup: FormGroup;
  data = {};
  currentParentRelatedDataId = [];
  updatedSubmit: number;

  secondaryElementTabName;
  tabs = [];
  tabsCount: number;
  currentSecondaryFormName: string;
  metaDataConfig: any = {};
  metaDataConfigData: any = {}; 
  arrayField: string;
  arrayFormField = [];
  overallTabFormData = [];

  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef,
    private simpleBulkService: SimpleBulkOperationService,
    private wizardBulkService: WizardBulkOperationService) {
  }


  ngAfterViewInit(): void {
    this.primaryFormName = this.tabConfig?.formGroup;
    this.secondaryElementTabName = this.tabConfig?.meta?.secondaryElementTabName;
    this.metaDataConfig = this.tabConfig?.meta?.metaDataConfig ?? {};
    this.arrayField = this.tabConfig.meta?.arrayFieldName;
    if (this.secondaryElementTabName) {
      this.getTabConfigurations();
    }
  }

  setArrayFormGroup(name) {
    // const formName = name + '_' + this.arrayField;
    // console.log(formName)
    // this.api.getFormGroupConfiguration(formName).subscribe((result: any) => {
    //   if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
    //       this.arrayFormField = this.fieldCS.toExistingFormFieldObjects(this.arrayFormField, result['results'][0]['fields']);
    //       let results =  {"meta_data": {}, "data": [{"object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825}, {"object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825}, {"object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825}, {"object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825}, {"object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825}, {"object_name": "VID_3900_3Buddy Fashion_WOMEN'S ETHNIC_WOMEN'S_WP_GOLD_BAU_CPM", "date": "2023-08-24", "startDate": "2023-08-24", "endDate": "2023-08-24", "startTime": "00:00:00", "endTime": "23:59:00", "planned_imps": 16, "object_identifier": "", "can_be_deleted": true, "roRevenueValue": 3.2, "total_supply": 539756, "revenueType": "CPM", "metric": null, "rate": 200.0, "page": "WOMEN'S", "property": "WP_GOLD", "event": "BAU", "bu": "WOMEN'S ETHNIC", "available_supply": 534825}]}
    //       let overALlErrors = results.data.filter(el => el.hasOwnProperty('over_all_errors'));
    //       results.data = results.data.filter(el => !el.hasOwnProperty('over_all_errors'));
    //       const extraMeta = {
    //         'secondFormGroup': this.secondFormGroup,
    //         'arrayField': 'data',
    //         'arrayFormField': this.arrayFormField
    //       }
    //       console.log(extraMeta)
    //       this.simpleBulkService.removeNonAssociatedData({extraMeta});
    //       this.simpleBulkService.addValues(results.data, extraMeta);
    //       this.cdr.detectChanges()
    //     }
    // });
  }

  getTabConfigurations() {
    const uiElement__name = this.secondaryElementTabName;
    this.api.getTabConfiguration(uiElement__name).subscribe((result: any) => {
      this.tabs = result?.[0]?.tab ?? [];
      this.tabsCount = this.tabs.length;
      this.getCurrentTab(0);
    });
  }

  getCurrentTab(event) {
    const currentTab = this.tabs[event];
    this.currentSecondaryFormName = currentTab.formGroup;
    this.wizardBulkService.setArrayFormGroup(this.currentSecondaryFormName, this.arrayField, this.arrayFormField);
  }

  outputFormGroup(formGroup) {
    this.secondFormGroup = formGroup;
    this.outputFormListener.emit(formGroup);
  }
}
