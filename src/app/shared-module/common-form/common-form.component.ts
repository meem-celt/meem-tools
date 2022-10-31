import { Component, Input, Output, EventEmitter, SimpleChanges, OnChanges, OnDestroy, ChangeDetectorRef, ElementRef } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';
import { debounceTime, startWith } from 'rxjs/operators';
import { OrderingState, dynamicSubscription } from 'src/app/_models/orderingState';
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
export class CommonFormComponent implements OnChanges, OnDestroy {
  @Output() values = new EventEmitter<any>();
  @Output() processedValues = new EventEmitter<any>();
  @Output() outputFormGroup = new EventEmitter<UntypedFormGroup>();
  @Output() isFormValid = new EventEmitter<boolean>();
  @Output() removeKeysFromStorage = new EventEmitter<Object>();
  @Output() formConfig = new EventEmitter<any>();
  @Output() formLoaded = new EventEmitter<boolean>();
  @Output() formConfiguration = new EventEmitter<any>();
  @Input() formName: string;
  @Input() id: number;
  @Input() form: UntypedFormGroup;
  @Input() submit: number;
  @Input() submitWithoutErrorField: number;
  @Input() duplicateData: boolean;
  @Input() externalData: any;
  @Input() acceptExternalData: boolean;
  @Input() dataManagedExternal: boolean = false;
  @Input() loaderPosition: number = 50;
  @Input() showLoader: boolean = true;
  @Input() horizontalOrientation = false;
  @Input() darkTheme = false;
  @Input() reset: number;
  @Input() submitOnChange: boolean;
  @Input() sessionStorageDelete: boolean = false;
  @Input() column: boolean = false;
  @Input() globalFilter = false;
  @Input() formEdit: boolean = false;
  fieldsData: any;
  subTitle: any;
  loader = false;
  formConfigurationsLoaded = false;
  formSubmitUrl: string;
  fields: any[] = [];
  previousValues: {} = {};
  currentValues: {} = {};
  metaValues: any = {};
  formFieldOrderingState: OrderingState[] = [];
  deleteKeys: string[] = [];
  formAPI: any;
  formValidSubscription: Subscription;
  formValueSubscription: Subscription;
  dynamicSubscriptions: dynamicSubscription[] = [];
  formsLoaded = {};
  firstLoad = true;
  uploadFormGroup: string = '';
  addFieldsBasedOnValues = [];
  permission: string;
  externalDataChange: boolean;
  externalCustomFieldsData: any;

  constructor(private fieldCS: FieldControlService, private dataShare: DataShareService,
    private api: ApiService, private cdr: ChangeDetectorRef, 
    private util: UtilsService, private el: ElementRef,
    private utilService: UtilsService, private fb: UntypedFormBuilder) { 
      this.dataShare.getPermission().subscribe(permission=>{
        this.permission = permission;
      })
     }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.id && changes.id.currentValue) {
      this.id = changes.id.currentValue;
    }
    if ((changes.submit && changes.submit.currentValue !== changes.submit.previousValue)
          || (changes.submitWithoutErrorField && changes.submitWithoutErrorField.currentValue !== changes.submitWithoutErrorField.previousValue)) {
      if (this.form && this.fields) {
        if(changes.submit && changes.submit.currentValue !== changes.submit.previousValue) {
          if (!this.form.valid) {
            let hiddenObjects = [];
            this.fields.map(ele => ele?.metaData.hidden == true || ele?.metaData.isHidden == true ? hiddenObjects.push(ele.key) : true);
            let filteredObjects = Object.keys(this.form.controls).filter(control_name => this.form.controls[control_name]['status'] == 'INVALID');
            filteredObjects = filteredObjects.filter(val => !hiddenObjects.includes(val));
            if (filteredObjects.length > 0) {
              filteredObjects.forEach(element => {
                const form = this.form.controls[element];
                if (form.hasOwnProperty('controls')) {
                  let filteredObjectsInFormArray = Object.keys(form['controls']).filter(control_name => form['controls'][control_name]['status'] == 'INVALID');
                  filteredObjectsInFormArray.forEach(index => {
                    if (form?.['controls']?.[index]?.controls) {
                      Object.keys(form['controls'][index].controls).forEach(el => {
                        form['controls'][index].controls[el].markAsTouched();
                      });
                    }
                  });
                }
                this.form.controls[element].markAsTouched();
                this.form.controls[element].markAsDirty();
              });
              const firstElementWithError = this.el.nativeElement.querySelector('#' + filteredObjects[0] + "_field");
              this.scrollTo(firstElementWithError);
              this.formLoaded.emit(false);
              return;
            }
          }
        }
        let processedValue: any;
        if (this.id && !this.duplicateData) {
          let changedFields = [];
          Object.keys(this.form.getRawValue()).forEach(element => {
            let fieldConfig = this.fields.find(field => field.key == element);
            let disabled = this.form.controls[element].disabled || fieldConfig.disabled || fieldConfig.metaData?.disableByDefault;
            if ((disabled || this.form.controls[element].touched) && this.form.controls[element].dirty) {
              changedFields.push(this.fields.find(el => el.key === element));
            }
          });
          processedValue = this.fieldCS.toValues(changedFields, this.form.getRawValue());
        } else {
          processedValue = this.fieldCS.toValues(this.fields, this.form.getRawValue());
        }
        let processedExternalCustomFieldsData = {};
        if (this.externalCustomFieldsData) {
          let customFields = Object.keys(this.externalCustomFieldsData);
          for (let i = 0; i < customFields.length; i++) {
            if (typeof this.externalCustomFieldsData[customFields[i]] == 'object') {
              processedExternalCustomFieldsData[customFields[i]] = this.externalCustomFieldsData[customFields[i]]['id'];
            } else if (Array.isArray(this.externalCustomFieldsData[customFields[i]])) {
              processedExternalCustomFieldsData[customFields[i]] = this.externalCustomFieldsData[customFields[i]].map((el: any) => el.id);
            } else {
              processedExternalCustomFieldsData[customFields[i]] = this.externalCustomFieldsData[customFields[i]];
            }
          }
        }
        processedValue = this.fieldCS.setCustomFieldsData(processedValue, this.customFields, processedExternalCustomFieldsData);
        let value = this.fieldCS.toValuesExceptional(this.fields, this.form.getRawValue());
        value = this.fieldCS.setCustomFieldsData(value, this.customFields, this.externalCustomFieldsData);
        this.values.emit(value);
        this.processedValues.emit(processedValue);
        this.form.markAsUntouched();
        this.form.markAsPristine();
      }
    }
    if (changes.externalData && changes.externalData.currentValue) {
      this.externalData = changes.externalData.currentValue;
      if (!changes.externalData.firstChange && this.formName) {
        this.externalDataChange = true;
        if (this.externalDataChange.hasOwnProperty('customFields')) {
          this.externalCustomFieldsData = Object.assign({}, this.externalDataChange['customFields']);
        }
        this.setDataToExistingForm(this.externalData, null, null, true);
        this.externalDataChange = false;
      }
      this.cdr.detectChanges();
    }
    if (changes.dataManagedExternal && changes.dataManagedExternal.currentValue) {
      this.setFormToEditMode();
    }
    if (changes.formName?.currentValue || (changes.reset && !changes.reset.firstChange && changes.reset.currentValue !== changes.reset.previousValue)) {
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
      this.subTitle = null;
      if (this.formValidSubscription) {
        this.formValidSubscription.unsubscribe();
      }
      if (this.formValueSubscription) {
        this.formValueSubscription.unsubscribe();
      }
      this.formAPI = undefined;
      this.formsLoaded[this.formName] = false;
      if (changes.reset && !changes.reset.firstChange) {
        this.previousValues = {};
        if(this.externalData){
          Object.keys(this.externalData).forEach(key => {
            delete this.externalData[key];
          });
        }
      }
      this.formName ? this.getFormConfigurations(this.formName) : true;
    }
  }

  scrollTo(el: Element): void {
    if (el) {
      el.scrollIntoView({behavior: "smooth", block:"end"});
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
    setTimeout(() => {
      this.formAPI = this.api.getFormGroupConfiguration(formName).subscribe((result) => {
        this.formConfigurationsLoaded = true;
        if (!result.results || result.results.length == 0) {
          this.formLoaded.emit(true);
        }
        this.formConfiguration.emit(result.results);
        this.loadForm(result.results, (parentKey ? parentKey : formName));
        this.setFormOrderingState(result.results, parentKey);
        this.cdr.detectChanges();
      });
    }, 250);
  }

  loadForm(formData: any, formName: string) {    
    formData.forEach(fields => {
      this.formConfig.emit(fields);
      if (fields.isMainForm) {
        this.formSubmitUrl = fields.url;
        this.metaValues = fields.meta;
      }
      if (fields?.meta?.subTitle) {
        this.subTitle = fields.meta.subTitle;
      }
      fields['fields'] = this.formSubmitUrl ? fields['fields'].map(ele => { ele['formURL'] = this.formSubmitUrl; return ele; }) : fields['fields'];
      this.fields = this.fieldCS.toExistingFormFieldObjects(this.fields, fields['fields']);
      this.fields = this.fieldCS.setDisabledOnUpdate(this.fields, (this.id && !this.duplicateData) ? true : false, this.permission);
      this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
      this.outputFormGroupEmitter();
      this.getEditData(fields['fields'].map((el: any) => el.key), formName, fields['fields']);
    });
    if (formData && formData[0] && formData[0]['meta']) {
      if (formData[0]['meta']['hasUploadComponent']) {
        if (formData[0]['meta']['uploadFormGroup']) {
          this.uploadFormGroup = formData[0]['meta']['uploadFormGroup'];
        } else {
          this.uploadFormGroup = '';
        }
      }
    }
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
    this.fields = this.fieldCS.toFormFieldObjects(this.fields);
    if (data && typeof data === 'object' && Object.keys(data).length > 0) {
      let combineData = {};
      if (data.hasOwnProperty('customFields')) {
        Object.assign(data, data['customFields']);
        delete data['customFields'];
      } 
      if (this.externalDataChange) {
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
          this.cdr.detectChanges();
        }, 500);
      }, callExternalData ? 500 : 200);
    } else {
      this.fieldCS.populateValuesToFormFields(this.fields, this.form.value);
      this.formLoad(formName, fields, true);
      this.cdr.detectChanges();
    }
  }

  get customFields() {
    return this.fields.filter(field => { if (field.metaData && field.metaData['isCustomField']) { return field; } });
  }

  get checkValueToAddOtherField() {
    return this.fields.filter(field => { if (field.metaData && field.metaData['checkValueToAddOtherField']) { return field; } });
  }
  
  getEditData(keys: any, formName: string, fields: any) {
    let dynamicFieldsKey = [];
    if (this.externalData && !this.id) {
      this.setDataToExistingForm(this.externalData, formName, fields);
      this.formEdit ? this.form['isEditForm'] = true : true;
    } else if (this.formSubmitUrl && this.id && !this.acceptExternalData) {
      let keys = this.fieldCS.getMetaKeys(this.fields).concat(this.fields.map(el => el.key));
      if (keys.length > 0) {
        let params = keys.filter(key => key ? key.includes('__') : false);
        if (params.length > 0) {
          params.forEach(param => {
            if (keys.includes(param.split('__')[0])) {
              let index = keys.findIndex(ele => ele == param);
              index > -1 ? delete keys[index] : true;
            }
          })
        }
      }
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
        this.form['recordId'] = this.id;
      }
      this.api.getBaseURL(this.formSubmitUrl.concat(this.id.toString(), "/?", this.api.toQueryParams(params))).subscribe(result => {
        if (result.hasOwnProperty('customFields')) {
          Object.assign(result, result['customFields']);
          delete result['customFields'];
        }
        result = this.updateDynamicFieldsToNewValues(dynamicFieldsKey, result);
        this.fieldsData = result;
        this.setDataToExistingForm(result, formName, fields);
        this.checkForAddingNewField();
      });
    } else if (this.id) {
      if (this.acceptExternalData) {
        this.setDataToExistingForm(this.externalData, formName, fields, false, keys);
      }
      if (this.duplicateData) {
        this.form['isEditForm'] = false;
      } else {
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

  checkForAddingNewField() {
    this.addFieldsBasedOnValues = this.checkValueToAddOtherField;
    if (this.addFieldsBasedOnValues && this.addFieldsBasedOnValues.length > 0) {
      this.addFieldsBasedOnValues.forEach(res => {
        if (res && res['metaData']['checkValueToAddOtherField']) {
          this.form.controls[res['key']].valueChanges.subscribe(value => {
            // check if value of field is same as that is needed to add a new field
            if (value && res['metaData'] && value['name'] === res['metaData']['value']) {
              // check for metadata
              if (res && res['metaData'] && res['metaData']['addForm'] && res['metaData']['addForm']['key']) {
                // check if not exist, then add new control
                if (!this.form.get(res['metaData']['addForm']['key'])) {
                  let newForm = Object.assign({}, res['metaData']['addForm']);
                  this.form.addControl(res['metaData']['addForm']['key'], this.fb.control(newForm));
                  if (this.fieldsData && this.fieldsData.hasOwnProperty(res['key'])) {
                    if (this.fieldsData[res['key']] && this.fieldsData[res['key']].name) {
                      const field = res['metaData']['addForm']['key'];
                      this.api.getBaseURL(this.formSubmitUrl.concat(this.id.toString(), "/?&fields=" + field)).subscribe({ next: result => {
                        if (result && result[field]) {
                          this.form.controls[res['metaData']['addForm']['key']].setValue(result[field]);
                        } else {
                          this.form.controls[res['metaData']['addForm']['key']].setValue('');
                        }
                      }, error: err => {
                        this.utilService.setErrors(err);
                        this.form.controls[res['metaData']['addForm']['key']].setValue('');
                      }});
                    }
                  } else {
                    this.form.controls[res['metaData']['addForm']['key']].setValue('');
                  }
                  if (res['metaData']['addForm']['orderingNumber']) {
                    this.fields.splice(parseInt(res['metaData']['addForm']['orderingNumber']), 0, newForm);
                  } else {
                    this.fields.push(newForm);
                  }
                }
              }
            } else {
              // check if value doesn't match but control exist, then remove new control
              if (res && res['metaData'] && res['metaData']['addForm'] && res['metaData']['addForm']['key']) {
                if (this.form.get(res['metaData']['addForm']['key'])) {
                  this.form.removeControl(res['metaData']['addForm']['key']);
                  this.fields = this.fields.filter(field => field.key !== res['metaData']['addForm']['key']);
                }
              }
            }
          });
        }
      });
    }
  }

  setFormOrderingState(formData: any, parentKey: string) {
    formData.forEach(fields => {
      fields['fields'].forEach(field => {
        const t: OrderingState = {
          key: field['key'],
          orderingNumber: field['orderingNumber'],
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
          let subscription = this.form.controls[field['key']].valueChanges.pipe(startWith("")).subscribe(value => {
            Object.assign(this.currentValues, {[field['key']]: value});
            if (!value && field['controlType'] === InputFieldConfig.typeheadDropdown && field?.metaData?.defaultDynamicField) {
              this.getFormConfigurations(this.fieldCS.getDynamicFormName(field, 'default'), field['key']);
            } else if (value && field['controlType'] === InputFieldConfig.typeheadDropdown && !value.hasOwnProperty('name')) {
              return;
            }
            if ((value && ((value.hasOwnProperty('name') && !this.checkIsPreviousSame(field['key'], value['id']))
              || (typeof value === "number" && !this.checkIsPreviousSame(field['key'], value))
              || (typeof value === "string" && !this.checkIsPreviousSame(field['key'], value))
              || (field['controlType'] === InputFieldConfig.radio && !this.checkIsPreviousSame(field['key'], value))
              || (field['controlType'] === InputFieldConfig.dashboardDropdown && !this.checkIsPreviousSame(field['key'], (value['id'] || value['label']))))) 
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
              //clear external data from form, before switching to other dynamic form 
              if(this.metaValues?.['clearFormExternalData']?.key) {
                const key = this.metaValues['clearFormExternalData'].key;
                if(this.externalData.hasOwnProperty(key) && value !== this.externalData[key]) {
                  this.externalData = {};
                }
              }
              this.getFormConfigurations(this.fieldCS.getDynamicFormName(field, value), field['key']);
            }
          });
          this.dynamicSubscriptions.push({ key: field['key'], subscription: subscription });
        }
      });
    });
  }
  
  removeKeysFromSessionStorage(deleteKeys: string[]) {
    if (deleteKeys.length > 0) {
      let wizardProcessedData = JSON.parse(sessionStorage.getItem("wizardProcessed"));
      let wizardData = JSON.parse(sessionStorage.getItem("wizard"));
      deleteKeys.forEach(key => {
        if(wizardProcessedData?.hasOwnProperty(key)) {
          delete wizardProcessedData[key];
        }
        if(wizardData?.hasOwnProperty(key)) {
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

  getBsClasses(field: any, index: number) {
    // If you need Input boxes to be displayed in one row use column, add col attribute in meta of inputField. 
    let css: string = '';
    css += this.horizontalOrientation ? '' : 'w-100 ';
    css += this.column && field.metaData?.col ? (field.metaData.col + (index == 0 ? ' pl-0' : '')) : '';
    return css;
  }

  removePreviousValues(keys: string[]) {
    keys.forEach(key => {
      if (this.previousValues && this.previousValues[key]) {
        delete this.previousValues[key];
      }
    });
  }

  checkIsPreviousSame(key: string, value: any) {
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

  trackByFn(index: number, field: any) {
    return field.id;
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
            if (this.metaValues && this.metaValues['atLeastOneFieldIsMandatory'] 
              && this.util.isObjectEmpty(this.fieldCS.toValues(this.fields, this.form.getRawValue()))) {
              this.isFormValid.emit(false);
            } else {
              this.isFormValid.emit(this.form.valid);
            }
          });
          if (this.submitOnChange && !this.externalData) {
            this.formValueSubscription = this.form.valueChanges.pipe(debounceTime(500)).subscribe(() => {
              this.values.emit(this.fieldCS.toValuesExceptional(this.fields, this.form.getRawValue()));
              this.processedValues.emit(this.fieldCS.toValues(this.fields, this.form.getRawValue()));
            });
          }
          this.loader = false;
          if (this.showLoader) {
            this.dataShare.setLoaderState({ loading: false });
          }
          this.cdr.detectChanges();
        }
      }
    } else {
      this.loader = false;
      if (this.showLoader) {
        this.dataShare.setLoaderState({ loading: false });
      }
    }
  }

  subTitlePosition(key: string) {
    return this.formFieldOrderingState.find(el => el.key == key)?.orderingNumber === this.subTitle.position;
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
