import { ChangeDetectorRef, Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormGroup, FormArray, FormControl } from '@angular/forms';
import { debounceTime, Subscription } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { SimpleBulkOperationServiceMultipleTabs } from 'src/app/wizard-module/_service/simple-bulk-operation-multiple-tabs.service';
import { SimpleBulkOperationService } from 'src/app/wizard-module/_service/simple-bulk-operation.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'wizard-simple-bulk-operation-multiple-tabs',
  templateUrl: './simple-bulk-operation-multiple-tabs.component.html',
  styleUrls: ['./simple-bulk-operation-multiple-tabs.component.scss']
})
export class SimpleBulkOperationMultipleTabsComponent {
  @Output() valueUpdated = new EventEmitter<boolean>();
  @Output() isFormValid = new EventEmitter<boolean>();
  @Output() outputFormListener = new EventEmitter<boolean>();
  @Output() buttonAction = new EventEmitter<string>();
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
  bulkForm: FormGroup;
  initialLoad = false;
  activeTabIndex = 0;
  externalDataPrimaryForm;
  isChangeTabOnResetSubscription: Subscription;
  metaDataConfigDataSubscription: Subscription;

  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private wizardBulkService: SimpleBulkOperationServiceMultipleTabs,
    private utilService: UtilsService,
    private simpleBulkService: SimpleBulkOperationService,
    private cdr: ChangeDetectorRef) {
    this.isChangeTabOnResetSubscription = this.wizardBulkService.getChangeTabOnReset().subscribe(res => {
      res ? this.checkForSwitchTabsOnInitialLoad() : false;
    });
    this.metaDataConfigDataSubscription = this.wizardBulkService.getMetaDataConfigData().subscribe(res => {
      this.metaDataConfigData = res;
    });
  }


  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.externalData?.currentValue) {
      if (!changes.externalData.firstChange) {
        this.loadExternalData();
      } else {
        this.externalDataPrimaryForm = changes.externalData.currentValue;
      }
    }
    if (changes?.errorResponseAfterSubmit?.currentValue) {
      const formArray = (this.secondFormGroup.controls[this.arrayField] as FormArray);
      this.simpleBulkService.setErrorsForMultiInputFields(this.errorResponseAfterSubmit, formArray, this.parentFormGroup, this.tabConfig.meta);
    }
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

  loadExternalData() {
    this.resetPrimaryDataOnReload();
  }

  switchTabs(tab: number) {
    this.activeTabIndex = tab;
    this.getCurrentTab(tab);
  }

  changeTabOnReset(tabName, isUpdateCurrentTab = false) {
    const tabIndex = this.tabs.findIndex(el => el.name === tabName);
    if (this.activeTabIndex !== tabIndex) {
      this.simpleBulkService.removeNonAssociatedData({ 'secondFormGroup': this.secondFormGroup, 'arrayField': this.arrayField, });
      this.switchTabs(tabIndex);
    } else {
      isUpdateCurrentTab ? this.wizardBulkService.updateFormOnTabSwitch(this.currentTab, this.parentFormGroup) : '';
    }
  }

  resetPrimaryDataOnReload() {
    setTimeout(() => {
      const reloadMetaConfig = this.currentTab?.meta['resetPrimaryDataOnReload'] ?? {};
      if (reloadMetaConfig?.['resetTabOnLoad']) {
        this.changeTabOnReset(reloadMetaConfig?.['tabName'], true);
      }
    }, 2000);
  }

  checkForSwitchTabsOnInitialLoad() {
    if (this.currentTab?.meta?.switchTabOnInitialLoad?.tabName && this.secondFormGroup && !this.initialLoad) {
      this.initialLoad = true;
      this.changeTabOnReset(this.currentTab.meta.switchTabOnInitialLoad.tabName);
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

  outputFormGroupSecondary(formGroup) {
    this.secondFormGroup = formGroup;
    this.secondFormGroup.valueChanges.pipe(debounceTime(500)).subscribe(event => {
      this.processDataForSummaryWidget(event[this.arrayField]);
    });
    this.outputFormListener.emit(formGroup);
    this.setFormLogic();
  }

  getCurrentTab(event) {
    this.currentTab = this.tabs[event];
    const getFormArrFields = async () => await this.wizardBulkService.setArrayFormGroup(this.tabs[event].formGroup, this.arrayField);
    getFormArrFields().then(formFields => {
      if (formFields.length > 0) {
        if (this.secondFormGroup && this.arrayField) {
          this.simpleBulkService.removeNonAssociatedData({ 'secondFormGroup': this.secondFormGroup, 'arrayField': this.arrayField, });
        }
        this.arrayFormField = formFields;
        this.currentSecondaryFormName = this.currentTab.formGroup;
        this.updatedSubmit = 0;
        this.updateBulkSubmit = 0;
        this.cdr.detectChanges();
      }
    });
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
      this.wizardBulkService.executionPlannerLogicForUDGoals(this.currentTab, this.parentFormGroup, extraMeta);
    }
  }

  updateSecondaryFormUsingBulkForm(event) {
    const formArray = (this.secondFormGroup.controls[this.arrayField] as FormArray);
    const data = Object.fromEntries(Object.entries(event).filter(([_, v]) => v !== null && v !== undefined));
    const bulkApplyMeta = this.currentTab?.meta?.bulkApplyForm ?? {};
    if (formArray && formArray.controls.length) {
      this.dataShare.setLoaderState({ loading: true });
      formArray.controls.forEach((control, index) => {
        if (control['controls']) {
          Object.keys(control['controls']).forEach(subControl => {
            const mappingControl = bulkApplyMeta?.['paramMapping']?.[subControl] ? bulkApplyMeta['paramMapping'][subControl] : subControl;
            if (subControl && mappingControl && (this.bulkForm?.controls?.[mappingControl]?.touched || this.bulkForm?.controls?.[mappingControl]?.dirty)) {
              let currentControl: FormControl = control['controls'][subControl];
              if (bulkApplyMeta?.['setValueUSingEval'].hasOwnProperty(mappingControl)) {
                eval(bulkApplyMeta['setValueUSingEval'][mappingControl]);
              } else if (data.hasOwnProperty(mappingControl) && data[mappingControl]) {
                currentControl.setValue(data[mappingControl]);
                currentControl.markAsTouched();
                currentControl.markAsDirty();
              }
            }
          });
        }
        if (index === formArray.controls.length - 1) {
          this.dataShare.setLoaderState({ loading: false });
          this.bulkForm.markAsUntouched();
          this.cdr.detectChanges();
        }
      });
    }
  }

  showModalBeforeSwitchingTabs(event) {
    const dialogMeta = this.tabs?.[0]?.meta?.['isShowDialogBeforeSwitch'] ?? '';
    if (dialogMeta) {
      if (this.secondFormGroup?.touched && this.secondFormGroup?.dirty && this.secondFormGroup?.value?.[this.arrayField].length !== 0) {
        this.utilService.showDialogBox(dialogMeta).subscribe((res: any) => {
          if (res) {
            this.dataShare.closeDialogBox();
            this.switchTabs(event);
          }
        });
      } else {
        this.switchTabs(event);
      }
    }
  }

  submitForm(event: any, isBulkForm = false) {
    if (event && this.formConfiguration) {
      if (isBulkForm) {
        this.updateSecondaryFormUsingBulkForm(event);
      }
      let data = this.utilService.setSubmitData(JSON.parse(sessionStorage.getItem("wizard")), event, this.formConfiguration.fields);
      sessionStorage.setItem("wizard", JSON.stringify(data));
    }
  }

  savePrimaryProcessedData(event) {
    this.saveDataInSessionStorage(event);
  }

  saveProcessedData(event: any, isBulkForm = false) {
    if (event && !isBulkForm) {
      this.isFormValid.emit(this.secondFormGroup.valid);
      this.saveDataInSessionStorage(event);
      this.valueUpdated.emit(true);
    }
  }

  saveDataInSessionStorage(event) {
    if (event && this.formConfiguration) {
      let data = this.utilService.setSubmitData(JSON.parse(sessionStorage.getItem("wizardProcessed")), event, this.formConfiguration.fields);
      sessionStorage.setItem("wizardProcessed", JSON.stringify(data));
    }
  }

  processDataForSummaryWidget(event) {
    const config = this.currentTab.meta?.summaryWidget?.calculated_metrics;
    const secondFormGroup = this.secondFormGroup;
    const form_data = secondFormGroup ? this.secondFormGroup.getRawValue()[this.arrayField] : [];
    let metaDataConfigData = this.metaDataConfigData;
    eval(config);
    this.metaDataConfigData = { ...metaDataConfigData };
    this.cdr.detectChanges();
  }

  resetBulkForm() {
    if (this.bulkForm) {
      this.bulkForm.reset();
    }
  }

  ngOnDestroy() {
    this.externalData = {};
    this.metaDataConfigData = {};
    this.isChangeTabOnResetSubscription.unsubscribe();
  }

}
