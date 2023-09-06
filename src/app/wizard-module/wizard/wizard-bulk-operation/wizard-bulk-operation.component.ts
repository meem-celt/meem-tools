import { ChangeDetectorRef, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { ExecutionPlannerService } from '../../_service/execution-planner.service';
import { SimpleBulkOperationService } from '../../_service/simple-bulk-operation.service';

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
  arrayFormField = [];
  data = {};
  metaDataConfig: any = {};
  currentParentRelatedDataId = [];
  updatedSubmit: number;
  arrayField: string;

  secondaryElementTabConfig;
  tabs = [];
  tabsCount: number;
  currentSecondaryFormName: string;

  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef) {
  }


  ngAfterViewInit(): void {
    const x = {
      'secondaryElementTabConfig': 'executionPlannerWithMultipleTabs',
    }
    this.tabConfig.meta = { ...this.tabConfig.meta, ...x };
    this.primaryFormName = this.tabConfig?.formGroup;
    this.secondaryElementTabConfig = this.tabConfig?.meta?.secondaryElementTabConfig;
    if (this.secondaryElementTabConfig) {
      this.getTabConfigurations();
    }
  }

  setArrayFormGroup(formName) {
    this.api.getFormGroupConfiguration(formName).subscribe((result: any) => {
      if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
        //  this.arrayFormField = this.fieldCS.toExistingFormFieldObjects(this.arrayFormField, result['results'][0]['fields']);
      }
    });
  }

  getTabConfigurations() {
    const uiElement__name = this.secondaryElementTabConfig;
    this.api.getTabConfiguration(uiElement__name).subscribe((result: any) => {
      this.tabs = result?.[0]?.tab ?? [];
      this.tabsCount = this.tabs.length;
      this.getCurrentTab(0);
    });
  }

  getCurrentTab(event) {
    const currentTab = this.tabs[event];
    this.currentSecondaryFormName = currentTab.formGroup;
    this.setArrayFormGroup(currentTab.formGroup);
  }
}
