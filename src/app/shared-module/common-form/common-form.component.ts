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
  @Input() form: FormGroup;
  @Input() submit: number;
  @Input() externalData: any;
  @Input() acceptExternalData: boolean;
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
        const value = this.fieldCS.toValuesExceptional(this.fields, this.form.getRawValue());
        this.values.emit(value);
        const processedValue = this.fieldCS.toValues(this.fields, this.form.getRawValue())
        this.processedValues.emit(processedValue);
      }
    }
    if (changes.externalData && changes.externalData.currentValue) {
      if (!changes.externalData.isFirstChange && this.formName) {
        this.externalData = changes.externalData.currentValue;
        this.setDataToExistingForm(this.externalData, true);
      } else {
        this.externalData = changes.externalData.currentValue;
        if (this.acceptExternalData) {
          this.setDataToExistingForm(this.externalData);
        } 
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
      this.getEditData();
    });
    this.dynamicValueChangeListener(formData);
  }

  setDataToExistingForm(data, callExternalData = false) {
    if (this.formAPI) {
      this.loader = true;
      setTimeout(() => {
        this.externalData = null;
      }, 5000);
      this.fields = this.fieldCS.toFormFieldObjects(this.fields);
      if (data) {
        const combineData = Object.assign({},data, this.fieldCS.getValidValue(this.fieldCS.toValues(this.fields, this.form.value)));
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
          this.fieldCS.setValueToFormControl(this.form, this.fields, combineData);
        }, callExternalData ? 500 : 200);
      } else {
        this.loader = false;
        this.fieldCS.populateValuesToFormFields(this.fields, this.form.value);
      }
      this.fieldCS.setValueToFormControl(this.form, this.fields, this.externalData);
    } else {
      setTimeout(() => {
        this.loader = false;
        this.setDataToExistingForm(data, callExternalData);
      }, 500);
    }
  }


  getEditData() {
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
      const params = {
        "fields": keys.join(","),
        "depth": 1
      };
      this.loader = true;
      this.form['isEditForm'] = true;
      this.api.getBaseURL(this.formSubmitUrl.concat(this.id.toString(), "/?", this.api.toQueryParams(params))).subscribe(result => {
        result = this.updateDynamicFieldsToNewValues(dynamicFieldsKey, result);
        this.setDataToExistingForm(result);
        setTimeout(() => {
          this.loader = false;
        }, 1200);
      });
    } else if (this.id) {
      if (this.acceptExternalData) {
        this.setDataToExistingForm(this.externalData);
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
            if (value && value.hasOwnProperty('name') && !this.checkIsPreviousSame(field['key'], value['id'])) {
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
              additionalFormName += field['key'].toString().concat('_', value['name'].toString());

              this.getFormConfigurations(additionalFormName);
            }
            if(value && !value.hasOwnProperty('name'))  {
              this.api.getBaseURL(field['url']).subscribe(result => {
                 const name = result.results.filter(data => data.id === value)[0].name;
                 if(name) {
                  const additionalFormName = field['key'].toString().concat('_', name.split(' ')[0].toString());
                  const previousValue = this.previousValues[field['key']];
                  if(!this.checkIsPreviousSame(field['key'], additionalFormName)) {
                    this.removeDynamicFields(previousValue);
                    setTimeout(() => {
                      this.addDynamicFields(additionalFormName);
                    },500);
                  }
                 } 
              });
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

  addDynamicFields(formName) {
    this.api.getFormGroupConfiguration(formName).subscribe((result) => {
      if (result && result.results) {
        if (result.results.length > 0) {
          let fields = result.results[0].fields;
          if (fields.length > 0) {
            fields.forEach(field => {
              let newForm = Object.assign({}, field);
              this.form.addControl(field.key, this.fb.control(newForm));
              if (this.externalData && this.externalData[field.key]) {
                this.form.controls[field.key].setValue(this.externalData[field.key]);
              }
              this.fields.push(field);
            });
          }
        }
      }
    });
  }

  removeDynamicFields(formName) {
    if (formName) {
      this.api.getFormGroupConfiguration(formName).subscribe((result) => {
        if (result && result.results) {
          if (result.results.length > 0) {
            {
              let fields = result.results[0].fields;
              if (fields.length > 0) {
                fields.forEach(field => {
                  this.form.removeControl(field.key);
                  this.fields = this.fields.filter(el => el.key !== field.key);
                });
              }
            }
          }
        }
      });
    }
  }

}
