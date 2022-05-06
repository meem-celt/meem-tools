import { Component, Input, Output, EventEmitter, SimpleChanges, OnInit, OnChanges, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';
import { debounce, debounceTime, startWith } from 'rxjs/operators';
import { OrderingState } from 'src/app/_models/orderingState';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from '../custom-forms/_service/field-control.service';
import { InputFieldConfig } from '../_config/input-field.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-common-form',
  templateUrl: './common-form.component.html',
  styleUrls: ['./common-form.component.scss']
})
export class CommonFormComponent implements OnInit, OnChanges, OnDestroy {
  @Output() public values = new EventEmitter<any>();
  @Output() public processedValues = new EventEmitter<any>();
  @Output() public closed = new EventEmitter<boolean>();
  @Output() public outputFormGroup = new EventEmitter<FormGroup>();
  @Output() public successSnackbarMessage = new EventEmitter<boolean>();
  @Output() public errorSnackbarMessage = new EventEmitter<boolean>();
  @Output() public isFormValid = new EventEmitter<boolean>();
  @Output() public removeKeysFromStorage = new EventEmitter<Object>();
  @Output() public formConfig = new EventEmitter<any>();
  @Output() formLoaded = new EventEmitter<any>();
  @Input() formName: string;
  @Input() id: number;
  @Input() form: FormGroup;
  @Input() submit: number;
  @Input() duplicateData?: boolean;
  @Input() externalData: any;
  @Input() acceptExternalData: boolean;
  @Input() dataManagedExternal: boolean = false;
  @Input() dataResetExternal: boolean = false;
  @Input() loaderPosition: number = 50;
  @Input() showLoader: boolean = true;
  @Input() horizontalOrientation = false;
  @Input() darkTheme = false;
  @Input() reset: number;
  @Input() submitOnChange: boolean;
  @Input() sessionStorageDelete: boolean = false;
  title: string = "";
  subTitle;
  initialLoad = false;
  loader = false;
  formConfigurationsLoaded = false;
  isFormReset = false;
  formSubmitUrl: string;

  fields: any[] = [];
  isSave = false;
  isUpdate = false;

  addMore: string = "";
  isSavePressed: boolean;
  previousValues: {} = {};
  currentValues: {} = {};
  count = 0;
  metaValues: any = {};

  formFieldOrderingState: OrderingState[] = [];
  deleteKeys: string[] = [];

  formAPI: any;
  formValidSubscription: Subscription;
  formValueSubscription: Subscription;
  dynamicSubscriptions = [];
  formsLoaded = {};
  firstLoad = true;

  constructor(private fieldCS: FieldControlService, private dataShare: DataShareService,
    private api: ApiService, private cdr: ChangeDetectorRef, private util: UtilsService) { }

  ngOnInit() {
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.id && changes.id.currentValue) {
      this.id = changes.id.currentValue;
    }
    if (changes.submit && changes.submit.currentValue !== changes.submit.previousValue) {
      if (this.form && this.fields) {
        let value = this.fieldCS.toValuesExceptional(this.fields, this.form.getRawValue());
        value = this.fieldCS.setCustomFieldsData(value, this.form.getRawValue(), this.customFields);
        this.values.emit(value);
        let processedValue = this.fieldCS.toValues(this.fields, this.form.getRawValue())
        processedValue = this.fieldCS.setCustomFieldsData(processedValue, this.form.getRawValue(), this.customFields);
        this.processedValues.emit(processedValue);
      }
    }
    if (changes.reset && !changes.reset.firstChange && changes.reset.currentValue !== changes.reset.previousValue) {
      this.initialLoad = false;
      this.loader = true;
      if (this.showLoader) {
        this.dataShare.setLoaderState({ loading: true, loaderPosition: this.loaderPosition });
      }
      let keys = this.fields.map(field => field.key);
      this.form = this.fieldCS.toFormGroup([]);
      this.fields = [];
      this.formFieldOrderingState = [];
      this.deleteKeys = [];
      this.removeDynamicSubscriptions(keys);
      this.removePreviousValues(keys);
      this.formsLoaded = {};
      this.firstLoad = true;
      if (this.formValidSubscription) {
        this.formValidSubscription.unsubscribe();
      }
      if (this.formValueSubscription) {
        this.formValueSubscription.unsubscribe();
      }
      this.formAPI = undefined;
      this.formsLoaded[this.formName] = false;
      this.getFormConfigurations(this.formName);
    }
    if (changes.externalData && changes.externalData.currentValue) {
      if (!changes.externalData.firstChange && this.formName) {
        this.externalData = changes.externalData.currentValue;
        this.setDataToExistingForm(this.externalData, null, null, true);
      } else {
        this.externalData = changes.externalData.currentValue;
      }
    }

    if (changes.dataManagedExternal && changes.dataManagedExternal.currentValue) {
      this.setFormToEditMode();
    }

    if (changes.formName && changes.formName.currentValue) {
      this.initialLoad = false;
      this.loader = true;
      if (this.showLoader) {
        this.dataShare.setLoaderState({ loading: true, loaderPosition: this.loaderPosition });
      }
      this.formName = changes.formName.currentValue;
      let keys = this.fields.map(field => field.key);
      this.form = this.fieldCS.toFormGroup([]);
      this.fields = [];
      this.formFieldOrderingState = [];
      this.deleteKeys = [];
      this.removeDynamicSubscriptions(keys);
      this.removePreviousValues(keys);
      this.formsLoaded = {};
      this.firstLoad = true;
      if (this.formValidSubscription) {
        this.formValidSubscription.unsubscribe();
      }
      if (this.formValueSubscription) {
        this.formValueSubscription.unsubscribe();
      }
      this.formAPI = undefined;
      this.formsLoaded[this.formName] = false;
      this.getFormConfigurations(this.formName);
    }
  }

  setFormToEditMode() {
    if (this.form) {
      this.form['isEditForm'] = true;
    } else {
      setTimeout(() => {
        this.setFormToEditMode();
      }, 300);
    }
  }

  getFormConfigurations(formName: string, parentKey?: string): void {
    this.formAPI = this.api.getFormGroupConfiguration(formName).subscribe((result) => {
      this.formConfigurationsLoaded = true;
      if (!result.results || result.results.length == 0) {
        this.formLoaded.emit(true);
      }
      this.loadForm(result.results, (parentKey ? parentKey : formName));
      this.setFormOrderingState(result.results, parentKey);
    });
  }

  loadForm(formData: any, formName: string) {    
    formData.forEach(fields => {
      this.formConfig.emit(fields);
      if(!this.initialLoad) {
        this.initialLoad = true;
        this.title = fields.title;
      }
      if (fields.isMainForm) {
        this.formSubmitUrl = fields.url;
        this.isSave = fields.isSave;
        this.isUpdate = fields.isUpdate;
        this.successSnackbarMessage.emit(fields.success_snackbar);
        this.errorSnackbarMessage.emit(fields.error_snackbar);
        this.metaValues = fields.meta;
      }
      if (fields.showAddMore) {
        this.addMore = fields.showAddMore;
      }
      this.fields = this.fieldCS.toExistingFormFieldObjects(this.fields, fields['fields']);
      this.fields = this.fieldCS.setDisabledOnUpdate(this.fields, (this.id && !this.duplicateData) ? true : false);
      this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
      this.outputFormGroupEmitter();
      this.getEditData(fields['fields'].map(el => el.key), formName, fields['fields']);
    });
    this.cdr.detectChanges();
    this.dynamicValueChangeListener(formData);
  }
  
  outputFormGroupEmitter() {
    if (this.form && Object.keys(this.form.controls).length > 0) {
      this.outputFormGroup.emit(this.form);
    } else {
      setTimeout(() => {
        this.outputFormGroupEmitter();
      }, 500);
    }
  }

  setDataToExistingForm(data: any, formName: string, fields: any, callExternalData = false, keys = null) {
    if (callExternalData) {
      this.loader = true;
      if (this.showLoader) {
        this.dataShare.setLoaderState({ loading: true, loaderPosition: this.loaderPosition });
      }
    }
    // setTimeout(() => {
    //   this.externalData = null;
    // }, 5000);
    this.fields.forEach(el => {
      if (this.externalData && this.externalData.hasOwnProperty(el.key)) {
        setTimeout(() => {
          delete this.externalData[el.key];
        }, 500);
      }
    });
    this.fields = this.fieldCS.toFormFieldObjects(this.fields);
    if (data && typeof data === 'object' && Object.keys(data).length > 0) {
      let combineData = {};
      if (data.hasOwnProperty('customFields')) {
        Object.assign(data, data['customFields']);
        delete data['customFields'];
      } 
      if (this.dataResetExternal) {
        combineData = Object.assign({}, data);
      } else if (this.dataManagedExternal) {
        combineData = Object.assign({}, this.fieldCS.getValidValue(this.fieldCS.toValuesExceptional(this.fields, this.form.value)), data);
      } else {
        combineData = Object.assign({}, data, this.fieldCS.getValidValue(this.fieldCS.toValuesExceptional(this.fields, this.form.value)));
      }
      this.fieldCS.populateValuesToFormFields(this.fields, combineData);
      if (this.metaValues && this.metaValues['removeKeys']) {
        this.metaValues['removeKeys'].forEach(el => {
          if (data.hasOwnProperty(el)) {
            delete data[el];
            delete this.externalData[el];
          }
        });
      }
      setTimeout(() => {
        if (keys && Array.isArray(keys)) {
          this.fieldCS.setValueToFormControl(this.form, this.fields.filter(el => keys.includes(el.key)), combineData);
        } else {
          this.fieldCS.setValueToFormControl(this.form, this.fields, combineData);
        }
        setTimeout(() => {
          this.formLoad(formName, fields, true);
        }, 500);
      }, callExternalData ? 500 : 200);
    } else {
      this.fieldCS.populateValuesToFormFields(this.fields, this.form.value);
      this.formLoad(formName, fields, true);
    }
  }

  get customFields() {
    return this.fields.filter(field => { if (field.metaData && field.metaData['isCustomField']) { return field; } });
  }

  getEditData(keys: any, formName: string, fields: any) {
    let dynamicFieldsKey = [];
    if (this.externalData && !this.id) {
      this.setDataToExistingForm(this.externalData, formName, fields);
    } else if (this.formSubmitUrl && this.id && !this.isFormReset && !this.acceptExternalData) {
      let keys = this.fieldCS.getMetaKeys(this.fields).concat(this.fields.map(el => el.key));
      for (let i = 0; i < keys.length; i++) {
        if (this.previousValues.hasOwnProperty(keys[i])) {
          dynamicFieldsKey.push(keys[i]);
          delete keys[i];
        }
      }
      keys = keys.filter(el => !(el in dynamicFieldsKey));
      if (this.fields.some(el => el['metaData'].hasOwnProperty('isCustomField'))) {
        keys.push('customFields');
      }
      const params = {
        "fields": keys.join(","),
        "depth": this.metaValues && this.metaValues['useCustomDepth'] ? this.metaValues['useCustomDepth'] : 1
      };
      if (this.duplicateData) {
        this.form['isEditForm'] = false;
      } else {
        this.form['isEditForm'] = true;
      }
      this.api.getBaseURL(this.formSubmitUrl.concat(this.id.toString(), "/?", this.api.toQueryParams(params))).subscribe(result => {
        if (result.hasOwnProperty('customFields')) {
          Object.assign(result, result['customFields']);
          delete result['customFields'];
        }
        result = this.updateDynamicFieldsToNewValues(dynamicFieldsKey, result);
        this.setDataToExistingForm(result, formName, fields);
      });
    } else if (this.id) {
      if (this.acceptExternalData) {
        this.setDataToExistingForm(this.externalData, formName, fields, false, keys);
      }
      if (this.duplicateData) {
        this.form['isEditForm'] = false;
      }else{
        this.form['isEditForm'] = true;
      }
    } else {
      this.formLoad(formName, fields, true);
    }
  }

  updateDynamicFieldsToNewValues(dynamicFieldsKey, results) {
    dynamicFieldsKey.forEach(element => {
      if (this.currentValues.hasOwnProperty(element) && results.hasOwnProperty(element)) {
        results[element] = this.currentValues[element];
      } else if (this.currentValues.hasOwnProperty(element)) {
        Object.assign(results, {[element] : this.currentValues[element]});
      }
    });
    return results;
  }

  setFormOrderingState(formData: any, parentKey: string) {
    let maxOrderingNumber = 0;
    if (this.formFieldOrderingState.length > 0) {
      maxOrderingNumber = Math.max.apply(null, this.formFieldOrderingState.map(el => el.orderingNumber));
    }
    formData.forEach(fields => {
      fields['fields'].forEach(field => {
        maxOrderingNumber += 1;
        const t: OrderingState = {
          key: field['key'],
          orderingNumber: maxOrderingNumber,
          parentKey: parentKey,
          isDynamic: field['isDynamic']
        }
        this.formFieldOrderingState.push(t);
      });
    });
  }

  deleteFormOrderingStateUsingFormOrder(parentKey: string) {
    this.formFieldOrderingState.forEach(el => {
      if (el.parentKey === parentKey) {
        if (el.isDynamic) {
          this.deleteFormOrderingStateUsingFormOrder(el.key);
        }

        this.deleteKeys.push(el.key);
      }
    });
  }

  dynamicValueChangeListener(formData) {
    formData.forEach(fields => {
      fields['fields'].forEach(field => {
        if (field['isDynamic']) {
          let subscription = this.form.controls[field['key']].valueChanges.subscribe(value => {
            Object.assign(this.currentValues, {[field['key']]: value});
            if (value && field['controlType'] === InputFieldConfig.typeheadDropdown && !value.hasOwnProperty('name')) {
              return;
            }
            if ((value && ((value.hasOwnProperty('name') && !this.checkIsPreviousSame(field['key'], value['id']))
              || (typeof value === "number" && !this.checkIsPreviousSame(field['key'], value))
              || (typeof value === "string" && !this.checkIsPreviousSame(field['key'], value))
              || (field['controlType'] === InputFieldConfig.radio && !this.checkIsPreviousSame(field['key'], value))
              || (field['controlType'] === InputFieldConfig.dashboardDropdown && !this.checkIsPreviousSame(field['key'], value['id'])))) 
              || (typeof value === "boolean" && !this.checkIsPreviousSame(field['key'], value))) {
              const currentLevel = this.formFieldOrderingState.filter(el => el.key === field['key']);
              if (currentLevel.length > 0) {
                this.deleteKeys = [];
                this.deleteFormOrderingStateUsingFormOrder(field['key']);
                this.formFieldOrderingState = this.formFieldOrderingState.filter(el => !this.deleteKeys.includes(el.key));
                this.form = this.fieldCS.removeExistingFormControlUsingKey(this.form, this.deleteKeys);
                this.fields = this.fieldCS.removeExistingFormObjectsUsingKey(this.fields, this.deleteKeys);
                if (this.sessionStorageDelete) {
                  this.removeKeysFromSessionStorage(this.deleteKeys);
                }
                this.removeDynamicSubscriptions(this.deleteKeys);
                this.removePreviousValues(this.deleteKeys);
              }
              this.addMore = "";
              this.getFormConfigurations(this.fieldCS.getDynamicFormName(field, value), field['key']);
            }
          });
          this.dynamicSubscriptions.push({ key: field['key'], subscription: subscription })
        }
      });
    });
  }
  
  removeKeysFromSessionStorage(deleteKeys) {
    let wizardProcessedData = JSON.parse(sessionStorage.getItem("wizardProcessed"));
    let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
    if(deleteKeys && Array.isArray(deleteKeys)) {
      deleteKeys.forEach(key => {
        if(wizardProcessedData.hasOwnProperty(key)) {
          delete wizardProcessedData[key];
        }
        if(wizardData.hasOwnProperty(key)) {
          delete wizardData[key];
        }
      });
      sessionStorage.setItem("wizardProcessed", JSON.stringify(wizardProcessedData));
      sessionStorage.setItem("wizard", JSON.stringify(wizardData));
    }
  }

  removeDynamicSubscriptions(keys: string[]) {
    keys.forEach(key => {
      if (this.dynamicSubscriptions) {
        let index = this.dynamicSubscriptions.findIndex(el => el.key == key);
        if (index > -1) {
          this.dynamicSubscriptions[index]['subscription'].unsubscribe();
          this.dynamicSubscriptions.splice(index, 1);
        }
      }
    });
  }

  removePreviousValues(keys: string[]) {
    keys.forEach(key => {
      if (this.previousValues && this.previousValues[key]) {
        delete this.previousValues[key];
      }
    });
  }

  checkIsPreviousSame(key, value) {
    if (this.previousValues && this.previousValues.hasOwnProperty(key)) {
      if (this.previousValues[key] === value) {
        return true;
      } else {
        this.previousValues[key] = value;
        return false;
      }
    }
    Object.assign(this.previousValues, {[key]: value});
    return false;
  }

  get defaultValuesOnEdit() {
    if (this.metaValues && this.metaValues.hasOwnProperty('setDefaultValueOnEdit')) {
      return this.metaValues['setDefaultValueOnEdit'];
    }
  }

  trackByFn(index, field) {
    return field.key;
  }

  formLoad(formName: string, fields: any, loaded = false) {
    if (this.firstLoad) {
      this.formsLoaded[formName] = loaded;
  
      if (loaded && fields) {
        let allLoaded = true;
  
        fields.forEach((field: any) => {
          if (field['isDynamic']) {
            this.formsLoaded[field['key']] = false;
          }
        });
  
        Object.keys(this.formsLoaded).forEach(form => {
          if (!form) {
            allLoaded = false;
          }
        });
  
        if (allLoaded) {
          this.firstLoad = false;
          this.formLoaded.emit(true);
          this.formValidSubscription = this.form.statusChanges.pipe(startWith('PENDING')).subscribe(() => {
            //Logic to emit form invalid, when there is no value present for the form, which needs at least one value to become valid
            if(this.metaValues && this.metaValues['atLeastOneFieldIsMandatory'] 
              && this.util.isObjectEmpty(this.fieldCS.toValues(this.fields, this.form.getRawValue()))) {
                this.isFormValid.emit(false);
            } else {
              this.isFormValid.emit(this.form.valid);
            }
          });
          if (this.submitOnChange && !this.externalData) {
            this.formValueSubscription = this.form.valueChanges.pipe(debounceTime(500)).subscribe(() => {
              let value = this.fieldCS.toValuesExceptional(this.fields, this.form.getRawValue());
              value = this.fieldCS.setCustomFieldsData(value, this.form.getRawValue(), this.customFields);
              this.values.emit(value);
              let processedValue = this.fieldCS.toValues(this.fields, this.form.getRawValue())
              processedValue = this.fieldCS.setCustomFieldsData(processedValue, this.form.getRawValue(), this.customFields);
              this.processedValues.emit(processedValue);
            });
          }
          this.loader = false;
          if (this.showLoader) {
            this.dataShare.setLoaderState({ loading: false });
          }
        }
      }
    } else {
      this.loader = false;
      if (this.showLoader) {
        this.dataShare.setLoaderState({ loading: false });
      }
    }
  }

  ngOnDestroy() {
    if (this.formValidSubscription) {
      this.formValidSubscription.unsubscribe();
    }
    if (this.formValueSubscription) {
      this.formValueSubscription.unsubscribe();
    }
  }
}
