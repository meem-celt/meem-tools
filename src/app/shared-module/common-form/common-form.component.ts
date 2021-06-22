import { Component, Input, Output, EventEmitter, SimpleChanges, OnInit, OnChanges, AfterViewInit } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { OrderingState } from 'src/app/common-pane/_models/common-pane.models';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from '../custom-forms/_service/field-control.service';
import { InputFieldConfig } from '../_config/input-field.config';

@Component({
  selector: 'app-common-form',
  templateUrl: './common-form.component.html',
  styleUrls: ['./common-form.component.scss']
})
export class CommonFormComponent implements OnInit, OnChanges, AfterViewInit {
  @Output() public values = new EventEmitter<any>();
  @Output() public processedValues = new EventEmitter<any>();
  @Output() public closed = new EventEmitter<boolean>();
  @Output() public outputFormGroup = new EventEmitter<FormGroup>();
  @Output() public successSnackbarMessage = new EventEmitter<boolean>();
  @Output() public errorSnackbarMessage = new EventEmitter<boolean>();
  @Output() public isFormValid = new EventEmitter<boolean>();
  @Output() public removeKeysFromStorage = new EventEmitter<Object>();
  @Input() formName: string;
  @Input() id: number;
  @Input() parentEntityId;
  @Input() form: FormGroup;
  @Input() submit: number;
  @Input() externalData: any;
  @Input() acceptExternalData: boolean;
  @Input() dataManagedExternal: boolean = false;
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
  customFields;
  hasAdditionalFields = false;
  addActionItemMetaData;
  isActionItemField = false;
  parentEntityData = [];
  addFieldsBasedOnValues;

  addMore: string = "";
  isSavePressed: boolean;
  previousValues: {} = {};
  currentValues: {} = {};
  count = 0;
  metaValues: any = {};
  // addButtonToggle: boolean;

  formFieldOrderingState: OrderingState[] = [];

  formAPI: any;

  constructor(private fieldCS: FieldControlService,
      private api: ApiService, private fb: FormBuilder) { }


  ngOnInit() {
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngAfterViewInit() {
    this.form.valueChanges.subscribe(() => {
      this.isFormValid.emit(this.form.valid);
    });
    setTimeout(() => {
      this.outputFormGroup.emit(this.form);
    }, 500);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.id && changes.id.currentValue) {
      this.id = changes.id.currentValue;
    }
    if (changes.submit && changes.submit.currentValue !== changes.submit.previousValue) {
      if (this.form && this.fields) {
        let value = this.fieldCS.toValuesExceptional(this.fields, this.form.getRawValue());
        this.setCustomFieldsData(value, this.form.getRawValue());
        this.values.emit(value);
        let processedValue = this.fieldCS.toValues(this.fields, this.form.getRawValue())
        this.setCustomFieldsData(processedValue, this.form.getRawValue());
        this.processedValues.emit(processedValue);
      }
    }
    if (changes.externalData && changes.externalData.currentValue) {
      if (!changes.externalData.firstChange && this.formName) {
        this.externalData = changes.externalData.currentValue;
        if (JSON.stringify(changes.externalData.previousValue) !== JSON.stringify(changes.externalData.currentValue)) {
          this.setDataToExistingForm(this.externalData, true);
        }
      } else {
        this.externalData = changes.externalData.currentValue;
      }
    }
    if (changes.formName && changes.formName.currentValue) {
      this.initialLoad = false;
      this.loader = true;
      this.formName = changes.formName.currentValue;
      this.form = this.fieldCS.toFormGroup([]);
      this.fields = [];
      this.formAPI = undefined;
      this.getFormConfigurations(this.formName);
    }
  }


  getFormConfigurations(formName): void {
    this.formAPI = this.api.getFormGroupConfiguration(formName).subscribe((result) => {
      this.formConfigurationsLoaded = true;
      this.loadForm(result.results);
      this.setFormOrderingState(result.results);
    });
  }

  setCustomFieldsData(patchData, values) {
    let customFields = {};
    if (this.customFields && this.customFields.length > 0) {
      this.customFields.forEach(field => {
        if (field.key) {
          if (patchData[field.key]) {
            if (Array.isArray(values[field.key])) {
              customFields[field.key] = values[field.key].map(item => item.id);
            } else {
              customFields[field.key] = values[field.key];
            }
            delete patchData[field.key];
          }
        }
      });
      patchData['customFields'] = customFields;
    }
  }

  loadForm(formData) {
    formData.forEach(fields => {
      if(!this.initialLoad) {
        this.initialLoad = true;
        if (this.id === undefined || this.id === null) {
          this.loader = false;
        }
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
      this.fields = this.fieldCS.setDisabledOnUpdate(this.fields, this.id ? true : false);
      this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
      this.getEditData(fields['fields'].map(el => el.key));
      this.checkForCustomFields();
    });
    this.dynamicValueChangeListener(formData);
  }

  setDataToExistingForm(data, callExternalData = false, keys = null) {
    if (this.formAPI) {
      this.loader = true;
      setTimeout(() => {
        this.externalData = null;
      }, 5000);
      this.fields = this.fieldCS.toFormFieldObjects(this.fields);
      if (data && typeof data === 'object' && Object.keys(data).length > 0) {
        let combineData = {};
        if (this.dataManagedExternal) {
          combineData = Object.assign({}, this.fieldCS.getValidValue(this.fieldCS.toValues(this.fields, this.form.value)), data);
        } else {
          combineData = Object.assign({}, data, this.fieldCS.getValidValue(this.fieldCS.toValues(this.fields, this.form.value)));
        }
        this.fieldCS.populateValuesToFormFields(this.fields, combineData);
        this.fields.forEach(el => {
          if (data.hasOwnProperty(el) 
              && !el.controlType.include(InputFieldConfig.timeArray)) {
            delete data[el];
            delete this.externalData[el];
          }
        });
        setTimeout(() => {
          setTimeout(() => {
            this.loader = false;
          }, 500);
          if (keys && Array.isArray(keys)) {
            this.fieldCS.setValueToFormControl(this.form, this.fields.filter(el => keys.includes(el.key)), combineData);
          } else {
            this.fieldCS.setValueToFormControl(this.form, this.fields, combineData);
          }
        }, callExternalData ? 500 : 200);
      } else {
        this.loader = false;
        this.fieldCS.populateValuesToFormFields(this.fields, this.form.value);
      }
      // this.fieldCS.setValueToFormControl(this.form, this.fields, this.externalData);
    } else {
      setTimeout(() => {
        this.loader = false;
        this.setDataToExistingForm(data, callExternalData);
      }, 500);
    }
  }

  checkForCustomFields() {
    this.customFields = this.fields.filter(field => { if (field.metaData && field.metaData['isCustomField']) { return field; } });
    this.addFieldsBasedOnValues = this.fields.filter(field => { if (field.metaData && field.metaData['checkValueToAddOtherField']) { return field; } });
    this.addActionItemMetaData = this.fields.filter(field => { if (field.metaData && field.metaData['hasActionItemMetaData']) { return field; } });
    if (this.addActionItemMetaData && this.addActionItemMetaData.length > 0) {
      this.isActionItemField = true;
    }
    if (this.parentEntityId) {
      this.setActionItemFieldData();
    }
  }

  setActionItemFieldData() {
    if (this.addActionItemMetaData && this.addActionItemMetaData.length > 0) {
      this.addActionItemMetaData.forEach(res => {
        if (this.form && this.form.controls[res['key']]) {
          if (!this.form.controls[res['key']].value) {
            this.api.getBaseURL(res['url'] + '&id=' + this.parentEntityId).subscribe(data => {
              if (data && data.results) {
                if (data.results.length > 0) {
                  this.form.controls[res['key']].setValue(data.results[0]);
                  this.form.controls[res['key']].disable();
                }
              }
            });
          }
        }
      });
    }
  }


  getEditData(keys) {
    let dynamicFieldsKey = [];
    if (this.externalData && !this.id) {
      this.setDataToExistingForm(this.externalData);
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
        "depth": 1
      };
      this.loader = true;
      this.form['isEditForm'] = true;
      this.api.getBaseURL(this.formSubmitUrl.concat(this.id.toString(), "/?", this.api.toQueryParams(params))).subscribe(result => {
        if (result.hasOwnProperty('customFields')) {
          Object.assign(result, result['customFields']);
          delete result['customFields'];
        }
        result = this.updateDynamicFieldsToNewValues(dynamicFieldsKey, result);
        this.setDataToExistingForm(result);
        setTimeout(() => {
          this.loader = false;
        }, 1200);
      });
    } else if (this.id) {
      if (this.acceptExternalData) {
        this.setDataToExistingForm(this.externalData, false, keys);
      }
      this.form['isEditForm'] = true;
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

  setFormOrderingState(formData) {
    let maxFormNumber = 0, maxOrderingNumber = 0;
    if (this.formFieldOrderingState.length > 0) {
      maxFormNumber = Math.max.apply(null, this.formFieldOrderingState.map(el => el.formOrder));
      maxOrderingNumber = Math.max.apply(null, this.formFieldOrderingState.map(el => el.orderingNumber));
    }
    formData.forEach(fields => {
      fields['fields'].forEach(field => {
        maxOrderingNumber += 1;
        const t: OrderingState = {
          key: field['key'],
          formOrder: maxFormNumber + 1,
          orderingNumber: maxOrderingNumber
        }
        this.formFieldOrderingState.push(t);
      });
    });
  }

  deleteFormOrderingStateUsingFormOrder(formOrder) {
    this.formFieldOrderingState = this.formFieldOrderingState.filter(el => el.formOrder <= formOrder);
  }

  dynamicValueChangeListener(formData) {
    formData.forEach(fields => {
      fields['fields'].forEach(field => {
        if (field['isDynamic']) {
          this.form.controls[field['key']].valueChanges.subscribe(value => {
            Object.assign(this.currentValues, {[field['key']]: value});
            if (value && ((value.hasOwnProperty('name') && !this.checkIsPreviousSame(field['key'], value['id']))
                || (typeof value === "number" && !this.checkIsPreviousSame(field['key'], value)))) {
              // this.form.controls[field['key']].setValue(value);
              const currentLevel = this.formFieldOrderingState.filter(el => el.key === field['key']);
              if (currentLevel.length > 0) {
                const keys = this.formFieldOrderingState.filter(el => el.formOrder > currentLevel[0].formOrder).map(el => el.key);
                this.deleteFormOrderingStateUsingFormOrder(currentLevel[0].formOrder);
                this.form = this.fieldCS.removeExistingFormControlUsingKey(this.form, keys);
                this.fields = this.fieldCS.removeExistingFormObjectsUsingKey(this.fields, keys);
                this.removeKeysFromStorage.emit(keys);
              }
              this.addMore = "";
              let additionalFormName = "";
              if (field.hasOwnProperty('dynamicFieldPrefix') && field['dynamicFieldPrefix'] && field['dynamicFieldPrefix'].length > 0) {
                additionalFormName = field['dynamicFieldPrefix'].toString().concat('_');
              }
              if (value.hasOwnProperty('name')) {
                additionalFormName += field['key'].toString().concat('_', value['name'].toString());
              } else {
                additionalFormName += field['key'].toString().concat('_', value.toString());
              }

              this.getFormConfigurations(additionalFormName);
            }
          });
        }
      });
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
}
