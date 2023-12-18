import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { combineLatest, debounceTime, lastValueFrom, Subscription, pairwise, startWith } from 'rxjs';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { Utility } from 'src/app/_helper/utils';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ExecutionPlannerService } from '../../_service/execution-planner.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { SimpleBulkOperationService } from '../../_service/simple-bulk-operation.service';

@Component({
  selector: 'wizard-simple-bulk-operation',
  templateUrl: './simple-bulk-operation.component.html',
  providers: [ExecutionPlannerService]
})
export class SimpleBulkOperationComponent implements OnChanges, AfterViewInit {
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
  summaryWidgetListener: Subscription;
  parentFormListener: Subscription;
  parentFormGroup: FormGroup;
  secondFormGroup: FormGroup;
  arrayFormField = [];
  data = {};
  metaDataConfig: any = {};
  currentParentRelatedDataId = [];
  updatedSubmit: number;
  arrayField: string;
  isSingleUpdate = false;
  isSingleUpdateIndex = 0;

  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef,
    private utilService: UtilsService,
    private executionPlannerService: ExecutionPlannerService,
    private simpleBulkService: SimpleBulkOperationService) {}

  ngAfterViewInit(): void {
    this.primaryFormName = this.tabConfig?.formGroup;
    this.formName = this.tabConfig?.meta?.secondayForm?.formName;
    this.metaDataConfig = this.tabConfig?.meta?.metaDataConfig;
    this.arrayField = this.tabConfig.meta?.arrayFieldName;
    this.tabConfig.meta['isSingleCreateUpdate'] = {
      'sessionStorageKey' : 'lead',
      'url' : 'core/lineItem/',
      'createSuccessText' : 'Line item has been created successfully',
      'createFailText' : 'Line item creation has been failed',
      'updateSuccessText' : 'Line item has been updated successfully',
      'updateFailText' : 'Line Item Update has been failed'
    }
    this.setArrayFormGroup();
    this.cdr.detectChanges();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.externalData?.currentValue) {
      this.loadExternalData();
    }
    if (changes?.errorResponseAfterSubmit?.currentValue) {
      const formArray = (this.secondFormGroup.controls[this.arrayField] as FormArray);
      this.simpleBulkService.setErrorsForMultiInputFields(this.errorResponseAfterSubmit, formArray, this.tabConfig.meta, this.parentFormGroup);
    }
    if (changes?.submit?.currentValue) {
      if (this.parentFormGroup && (this.parentFormGroup.valid || this.parentFormGroup.disabled)) {
        this.updatedSubmit = changes.submit.currentValue;
      }
      this.parentFormGroup.markAllAsTouched();
    }
  }

  loadExternalData() {
    if (this.secondFormGroup && this.arrayFormField && this.arrayFormField.length > 0) {
      const formArray = (this.secondFormGroup.controls[this.arrayField] as FormArray);
      if (formArray) {
        formArray?.controls ? formArray.clear() : '';
        let formData = [];
        if (this.externalData) {
          formData = Array.isArray(this.externalData[this.arrayField]) ? this.externalData[this.arrayField] : [this.externalData];
        }
        if (Object.keys(formData).length > 0) {
          if (this.externalData.hasOwnProperty(this.arrayField) && Array.isArray(this.externalData[this.arrayField])) {
            this.externalData[this.arrayField].forEach(el => {
              this.addFgToFormArray(el);
            })
          } else {
            this.addFgToFormArray(this.externalData);
          }
        }
        this.executionPlannerService.resetPrimaryDataOnReload(this.parentFormGroup, this.externalData, this.tabConfig.meta);
      }
    } else {
      setTimeout(() => {
        this.loadExternalData();
      }, 250);
    }
  }

  outputFormGroupParent(event: FormGroup) {
    this.parentFormGroup = event;
    this.simpleBulkService.setFormGroupData(event);
    if (this.tabConfig.meta?.logic) {
      this[this.tabConfig.meta.logic]();
    }
  }

  mediaPlanLogic() {
    const lookUpKeys = this.tabConfig.meta?.parentForm?.lookUpKeys;
    let lookUpkeysChangeListner = {};
    lookUpKeys.forEach((field: string) => {
      if (field && this.parentFormGroup?.controls?.[field]) {
        lookUpkeysChangeListner[field] = this.parentFormGroup.controls[field].valueChanges;
      }
    });
    this.changeListnerSubscriberForText = combineLatest(lookUpkeysChangeListner).pipe(startWith(null), pairwise(), debounceTime(500)).subscribe(([prevChange, change]: any) => {
      if ((!prevChange && change) || (Object.keys(prevChange).every(el => (prevChange[el].hasOwnProperty('id') && change[el].hasOwnProperty('id') && prevChange[el]['id'] !== change[el]['id'])
        || (Number.isInteger(prevChange[el]) && change[el].hasOwnProperty('id') && prevChange[el] !== change[el]['id']) || this.parentFormGroup?.controls[el]?.disabled))) {
        this.dataShare.setLoaderState({ loading: true });
        this.removeNonAssociatedData();
        this.getSecondaryData(change);
        this.getPrimaryData(change);
      }
    });
  }

  executionPlannerLogic() {
    const extraMeta = {
      'secondFormGroup': this.secondFormGroup,
      'arrayField': this.arrayField,
      'arrayFormField': this.arrayFormField
    }
    const lookUpKey = this.tabConfig.meta?.summaryWidget?.["lookUpKey"] ?? '';
    if (this.parentFormGroup?.controls?.[lookUpKey]) {
      this.parentFormListener = this.parentFormGroup?.controls?.[lookUpKey].valueChanges.subscribe(res => {
        this.data = res?.['id'] ? res : {};
        this.cdr.detectChanges();
      });
    }
    this.executionPlannerService.executionPlannerLogic(this.tabConfig, this.parentFormGroup, extraMeta);
  }

  getPrimaryData(params) {
    let getParams = {};
    const url = this.tabConfig.meta?.parentForm?.url;
    Object.keys(params).forEach(key => {
      getParams[key] = this.fieldCS.getProcessedData(params[key]);
    });
    getParams = Utility.renameKeyWithNewName(this.tabConfig.meta?.parentForm?.paramMapping, getParams);
    this.data = {};
    lastValueFrom(this.api.getBaseURL(url + this.api.toQueryParams(getParams))).then(result => {
      if (result && Array.isArray(result.results) && result.results.length > 0) {
        this.data = result.results[0];
        this.cdr.detectChanges();
      }
    });
  }

  getSecondaryData(params) {
    const url = this.tabConfig.meta?.secondayForm?.url;
    let getParams = {};
    Object.keys(params).forEach(key => {
      getParams[key] = this.fieldCS.getProcessedData(params[key]);
    });
    if (Object.keys(getParams).length > 0 && !Utility.isObjectEmpty(getParams)) {
      lastValueFrom(this.api.getBaseURL(url + this.api.toQueryParams(getParams))).then(result => {
        this.currentParentRelatedDataId = result.map(el => el.id);
        this.addValues(result);
        this.dataShare.setLoaderState({ loading: false });
      }).catch(error => {
        this.dataShare.setLoaderState({ loading: false });
      });
    } else {
      this.dataShare.setLoaderState({ loading: false });
    }
  }

  removeNonAssociatedData() {
    const formArray = (this.secondFormGroup.controls[this.arrayField] as FormArray);
    let deleteIndexes = [];
    formArray.controls.forEach((fg: FormGroup, index) => {
      if (!fg.valid && Utility.isObjectEmpty(fg.value, this.arrayFormField.filter(el => el.metaData?.isHidden).map(el => el.key))) {
        deleteIndexes.push(index);
      }
    });
    if (deleteIndexes.length) {
      for (let i = deleteIndexes.length - 1; i >= 0; i--) {
        formArray.removeAt(deleteIndexes[i]);
      }
    }
    let id = [];
    let parentData = sessionStorage.getItem('wizard') ? JSON.parse(sessionStorage.getItem('wizard')) : null;
    if (parentData?.['lineitems']) {
      id = parentData['lineitems'].map(el => el.id);
      sessionStorage.removeItem('wizard');
    } else {
      id = this.currentParentRelatedDataId;
    }
    if (id.length) {
      for (let i = id.length - 1; i >= 0; i--) {
        const index = formArray.value.findIndex(el => el.id === id[i]);
        formArray.removeAt(index);
      }
    }
  }

  outputFormGroup(formGroup) {
    this.secondFormGroup = formGroup;
    this.summaryWidgetListener = this.secondFormGroup.valueChanges.pipe(debounceTime(500)).subscribe(event => {
      this.processDataForSummaryWidget(event[this.arrayField]);
    });
    this.outputFormListener.emit(formGroup);
  }

  processDataForSummaryWidget(event) {
    const config = this.tabConfig.meta?.summaryWidget?.calculated_metrics;
    eval(config);
    this.data = { ...this.data };
    this.cdr.detectChanges();
  }

  addValues(values) {
    for (let i = 0; i < values.length; i++) {
      this.addFgToFormArray(values[i]);
      if(i === values.length - 1) {
        this.cdr.detectChanges();
      }
    }
  }

  addFgToFormArray(value) {
    const formArray = (this.secondFormGroup.controls[this.arrayField] as FormArray);
    let fields = JSON.parse(JSON.stringify(this.arrayFormField));
    this.fieldCS.populateValuesToFormFields(fields, value);
    let fg: FormGroup = this.fieldCS.toFormGroup(fields);
    this.fieldCS.setValueToFormControl(fg, fields, value);
    if (formArray) {
      formArray.push(fg);
    }
  }

  setArrayFormGroup() {
    const formName = this.formName + '_' + this.arrayField;
    lastValueFrom(this.api.getFormGroupConfiguration(formName)).then((result : any) => {
      if (result && result['results'] && result['results'][0] && result['results'][0]['fields']) {
        this.arrayFormField = this.fieldCS.toExistingFormFieldObjects(this.arrayFormField, result['results'][0]['fields']);
      }
    });
  }

  submitForm(event: any) {
    if (event) {
      let data = this.utilService.setSubmitData(JSON.parse(sessionStorage.getItem("wizard")), event, this.formConfiguration.fields);
      sessionStorage.setItem("wizard", JSON.stringify(data));
    }
  }

  savePrimaryProcessedData(event: any) {
    this.saveDataInSessionStorage(event);
    setTimeout(() => {
      const formArray = (this.secondFormGroup.controls[this.arrayField] as FormArray);
      if (formArray.value.length > 0) {
        const validationPayloadArr = this.simpleBulkService.checkForValidation(formArray.value, this.tabConfig.meta);
        (validationPayloadArr?.isPayloadHasError && validationPayloadArr?.finalPayload) ? this.simpleBulkService.setErrorsForMultiInputFields(validationPayloadArr.finalPayload, formArray, this.tabConfig.meta, this.parentFormGroup) : this.valueUpdated.emit(true);
      }
    }, 200);
  }

  saveProcessedData(event: any) {
    if (event) {
      this.isFormValid.emit(this.secondFormGroup.valid);
      this.saveDataInSessionStorage(event);
      if(this.tabConfig?.meta?.['isSingleCreateUpdate'] && this.isSingleUpdate) {
        this.createUpdateSingleForm(event);
      }
    }
  }

  saveDataInSessionStorage(event) {
    let data = this.utilService.setSubmitData(JSON.parse(sessionStorage.getItem("wizardProcessed")), event, this.formConfiguration.fields);
    sessionStorage.setItem("wizardProcessed", JSON.stringify(data));
  }


  checkForValidationErrors(event) {
    if (event) {
      const formArray = (this.secondFormGroup.controls[this.arrayField] as FormArray);
      if (formArray.value.length > 0 && this.parentFormGroup && this.tabConfig?.meta) {
        const validationPayloadArr = this.simpleBulkService.checkForValidation(formArray.value, this.tabConfig.meta);
        validationPayloadArr ? this.simpleBulkService.setErrorsForMultiInputFields(validationPayloadArr.finalPayload, formArray, this.tabConfig.meta, this.parentFormGroup) : '';
        if (this.tabConfig?.meta?.['isSingleCreateUpdate'] && !validationPayloadArr?.isPayloadHasError
          && event.action === 'Update' && !this.isSingleUpdate) {
          this.isSingleUpdate = true;
          this.updatedSubmit = Number.isInteger(this.updatedSubmit) ? this.updatedSubmit + 1 : 0;
          this.isSingleUpdateIndex = event.index;
        }
      }
    }
  }


  setResponseAfterSubmit(data, isSingleCreateUpdateMeta, updateId, type) {
    let finalRes = {...data, ...{'index': this.isSingleUpdateIndex}};
    const formArray = (this.secondFormGroup.controls[this.arrayField] as FormArray);
    this.simpleBulkService.setErrorsForMultiInputFields([finalRes], formArray, this.tabConfig.meta, this.parentFormGroup);
    this.simpleBulkService.setToasterForUpdate(isSingleCreateUpdateMeta, updateId, type);
    this.dataShare.setLoaderState({ loading: false});
  }

  createUpdateSingleForm(data) {
    const isSingleCreateUpdateMeta = this.tabConfig.meta['isSingleCreateUpdate'] ?? {};
    this.isSingleUpdate = false;
    if (data[this.arrayField].length > 0) {
      this.dataShare.setLoaderState({ loading: true, loaderPosition: 50 });
      let finalPayload = data[this.arrayField].filter(el => el.index === this.isSingleUpdateIndex)[0];
      if (isSingleCreateUpdateMeta?.['sessionStorageKey'] && finalPayload[0]) {
        const sessionStorageRes = JSON.parse(sessionStorage.getItem(isSingleCreateUpdateMeta['sessionStorageKey']));
        sessionStorageRes ? finalPayload = { ...finalPayload, ...{ [isSingleCreateUpdateMeta['sessionStorageKey']]: sessionStorageRes } } : '';
      }
      const url = isSingleCreateUpdateMeta.url;
      const updateId = Number.isInteger(finalPayload['id']) ? finalPayload['id'] : '';
      const requestType = updateId ? this.api.patchBaseURL(url, updateId, finalPayload) : this.api.postBaseURL(url, finalPayload);
      if (this.secondFormGroup.valid && url) {
        requestType.subscribe({
          next: res => {
            this.setResponseAfterSubmit(res, isSingleCreateUpdateMeta, updateId, 'success');
          }, error: (err: any) => {
            this.setResponseAfterSubmit(err.error, isSingleCreateUpdateMeta, updateId, '');
          }
        });
      }
    }
  }

  ngOnDestroy() {
    this.data = {};
    if(this.changeListnerSubscriberForText) {
      this.changeListnerSubscriberForText.unsubscribe();
    }
    if(this.summaryWidgetListener) {
      this.summaryWidgetListener.unsubscribe();
    }
    if(this.parentFormListener) {
      this.parentFormListener.unsubscribe();
    }
  }
}
