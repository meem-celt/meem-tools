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
  currentTab;
  bulkFormConfiguration: any;
  bulkFormExternalData = {};
  updateBulkSubmit: number;
  bulkForm:FormGroup

  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private wizardBulkService: WizardBulkOperationService,
    private utilService: UtilsService,
    private cdr: ChangeDetectorRef) {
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

  setFormLogic() {
    if (this.tabConfig.meta?.logic) {
      this[this.tabConfig.meta.logic]();
    }
  }

  outputFormGroupBulkFormGroup(event) {
     this.bulkForm = event;
  }

  outputFormGroupParent(event) {
    this.parentFormGroup = event;
  }

  outputFormGroup(formGroup) {
    this.secondFormGroup = formGroup;
    this.outputFormListener.emit(formGroup);
  }

  getCurrentTab(event) {
    this.currentTab = this.tabs[event];
    this.currentSecondaryFormName = this.currentTab.formGroup;
    this.updatedSubmit = 0;
    this.updateBulkSubmit = 0;
    this.wizardBulkService.setArrayFormGroup(this.currentSecondaryFormName, this.arrayField, this.arrayFormField);
    setTimeout(() => {
      this.setFormLogic();
    }, 1000);
  }

  getTabConfigurations() {
    const uiElement__name = this.secondaryElementTabName;
    this.api.getTabConfiguration(uiElement__name).subscribe((result: any) => {
      this.tabs = result?.[0]?.tab ?? [];
      this.tabsCount = this.tabs.length;
      this.getCurrentTab(0);
    });
  }

  executionPlannerLogicUDGoals() {
    if (this.secondFormGroup && this.parentFormGroup) {
      const extraMeta = {
        'secondFormGroup': this.secondFormGroup,
        'arrayField': this.arrayField,
        'arrayFormField': this.arrayFormField,
        'formName': this.currentSecondaryFormName
      }
      this.wizardBulkService.executionPlannerLogicForUDGoals(this.currentTab, this.parentFormGroup, extraMeta, this.metaDataConfigData);
    }
  }

  updateSecondaryFormUsingBulkForm(event) {
    const formArray = (this.secondFormGroup.controls[this.arrayField] as FormArray);
    const data = Object.fromEntries(Object.entries(event).filter(([_, v]) => v !== null && v !== undefined));
    if (formArray && formArray.controls.length) {
      this.dataShare.setLoaderState({ loading: true });
      formArray.controls.forEach((control, index) => {
        if (control['controls']) {
          Object.keys(control['controls']).forEach(subControl => {
            console.log(subControl)
            if (subControl && data.hasOwnProperty(subControl) && (this.bulkForm.controls[subControl].touched && this.bulkForm.controls[subControl].dirty)) {
              control['controls'][subControl].setValue(data[subControl]);
            }
          });
        }
        if (index === formArray.controls.length - 1) {
          this.dataShare.setLoaderState({ loading: false });
          this.bulkForm.markAsUntouched();
        }
      });
    }
  }

  submitForm(event: any, isBulkForm = false) {
    if (event) {
      if (isBulkForm) {
         this.updateSecondaryFormUsingBulkForm(event);
      }
      let data = this.utilService.setSubmitData(JSON.parse(sessionStorage.getItem("wizard")), event, this.formConfiguration.fields);
      sessionStorage.setItem("wizard", JSON.stringify(data));
    }
  }

  savePrimaryProcessedData(event) {
    this.saveDataInSessionStorage(event);
    this.valueUpdated.emit(true);
  }

  saveProcessedData(event: any, isBulkForm = false) {
    if (event) {
      this.saveDataInSessionStorage(event);
      this.isFormValid.emit(this.secondFormGroup.valid);
      this.valueUpdated.emit(true);
    }
  }

  saveDataInSessionStorage(event) {
    let data = this.utilService.setSubmitData(JSON.parse(sessionStorage.getItem("wizardProcessed")), event, this.formConfiguration.fields);
    sessionStorage.setItem("wizardProcessed", JSON.stringify(data));
  }

}
