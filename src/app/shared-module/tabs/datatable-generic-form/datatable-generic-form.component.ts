import { Component, OnInit, Output, EventEmitter, Input, SimpleChanges, OnChanges, AfterViewChecked } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from '../../custom-forms/_service/field-control.service';
import { ActivatedRoute } from '@angular/router';
import { UntypedFormBuilder, UntypedFormGroup, UntypedFormArray } from '@angular/forms';
import { TargetingUtlity } from '../targeting/targeting.utility';
import { Subscription } from 'rxjs';
import { OrderingState } from 'src/app/_models/orderingState';
import { UtilsService } from 'src/app/_services/utils.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-datatable-generic-form',
  templateUrl: './datatable-generic-form.component.html',
  styleUrls: ['./datatable-generic-form.component.scss']
})
export class DatatableGenericFormComponent implements OnInit, OnChanges, AfterViewChecked {
  @Output() public formLoad = new EventEmitter<boolean>();
  @Output() public disableUpdate = new EventEmitter<boolean>();
  @Input() isReset;
  @Input() isUpdate: number = 0;
  @Input() activeConfig;
  form: UntypedFormGroup;
  formFields: any[];
  overAllFormFields = [];
  isFormArray: boolean;
  formArrayName: string;
  arrayGroup: UntypedFormGroup;
  activeTabName: string;
  prevTabSelect: string;
  formValues: {} = {};
  activePresetType: any = [];
  firstTabToLoadInfo = {};
  allFormConfigurations: any = {};
  loaded = false;
  formLoaderCounter = 0;
  formReloaded = true;
  tabName: string;
  pageId;
  submitingUrl;
  successToast;
  failureToast;
  customTabs = [];
  orignalCustomTabDataLength = 0;
  dynamicFormLoading = false;
  dynamicFormData: any;
  isCustomComponent: boolean = false;
  customComponent: string = '';
  private routeSub: Subscription;
  tabSelect = false;
  addMore: string = "";
  previousValues: {} = {};
  currentValues: {} = {};
  submit = 0;
  deleteIndex = -1;
  formFieldOrderingState: OrderingState[] = [];
  dynamicFields = [];
  fields: any[] = [];
  existingArrayValues:any[] = [];
  formAPI: any;
  constructor(private service: ApiService,
    private fieldCS: FieldControlService,
    private fb: UntypedFormBuilder,
    private route: ActivatedRoute,
    private utilService: UtilsService,
    private dataShare: DataShareService) {
    this.formValues = new Object();
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngOnInit(): void {
    this.formLoad.emit(false);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.isReset?.currentValue) {
      this.resetForm();
    }
    if (changes?.isUpdate?.currentValue && changes.isUpdate.currentValue !== changes.isUpdate.previousValue) {
      this.tabSelect = false;
      this.submit++;
    }
    if (changes?.activeConfig?.currentValue && changes.activeConfig.currentValue !== changes.activeConfig.previousValue) {
      this.activeConfig = changes.activeConfig.currentValue;
      this.getActivePreset();
    }
  }

  ngAfterViewChecked() {
    this.dynamicValueChangeListener();
  }

  getActivePreset() {
    if (this.activeConfig) {
      this.service.getTabMenuList(this.activeConfig).toPromise().then(result => {
        if (result && result.length > 0) {
          this.activePresetType = result.sort(function (first, second) { return first.orderingNumber - second.orderingNumber; });
          const presets = this.activePresetType.map(f => f.form__name).filter(f => f.length > 0);
          this.firstTabToLoadInfo['preset'] = this.activePresetType[0].form__name;
          this.firstTabToLoadInfo['name'] = this.activePresetType[0].displayName ? this.activePresetType[0].displayName : this.activePresetType[0].name;
          this.firstTabToLoadInfo['displayName'] = this.activePresetType[0].displayName ? this.activePresetType[0].displayName : this.activePresetType[0].name;
          for (let i = 0; i < presets.length; i++) {
            const preset = presets[i];
            const presetMeta = this.activePresetType.filter(f => f.form__name === preset)[0].meta;
            if (preset) {
              presetMeta?.isCustomComponent ? this.formLoaderCounter += 1 : this.getFormConfiguration(preset);
            }
          }
        }
      });
    }
  }

  onTabSelect(form_name, name) {
    this.submit++;
    this.tabSelect = true;
    this.prevTabSelect = this.activeTabName;
    this.activeTabName = form_name;
    this.tabName = name;
    const presetMeta = this.activePresetType.filter(f => f.form__name === form_name)[0].meta;
    if (presetMeta?.isCustomComponent) {
      this.isCustomComponent = true;
      this.isFormArray = false;
      this.customComponent = presetMeta['customComponent'];
      return;
      // Need not bother about rest of this function if it is a custom component. 
    }
    if (form_name) {
      this.isCustomComponent = false;
      this.formFields = null;
      if (form_name === this.activeTabName) {
        this.loadForm(form_name);
      }
    }
  }


  setActiveTabOnload() {
    setTimeout(() => {
      this.onTabSelect(this.firstTabToLoadInfo['preset'], this.firstTabToLoadInfo['displayName']);
      this.loaded = true;
      this.formReloaded = true;
      this.formLoad.emit(true);
    }, 4000);
  }

  getFormValues(form_name: string) {
    this.routeSub = this.route.params.subscribe(params => {
      if (params['id']) {
        this.pageId = params['id'];
      }
    });
    if (this.pageId) {
      this.form['isEditForm'] = true;
    }
    let field = this.allFormConfigurations[form_name][0].fields.filter(el => !el.metaData['isCustomField']).map(el => el.key).join(',');

    const datepickerRangeField = this.allFormConfigurations[form_name][0].fields.filter(el => el.controlType === 'datepickerRange');
    if (datepickerRangeField.length > 0) {
      if (datepickerRangeField[0] && datepickerRangeField[0].metaData) {
        if (datepickerRangeField[0].metaData['range_keys']) {
          field = field.concat(',' + Object.keys(datepickerRangeField[0].metaData['range_keys']).map(el => datepickerRangeField[0].metaData['range_keys'][el]).join(','));
        }
      }
    }

    // Check for Custom Fields
    if (this.allFormConfigurations[form_name][0].fields.some(el => el.metaData['isCustomField'])) {
      field = field.concat(',' + 'customFields');
    }


    this.allFormConfigurations[form_name][0].fields.forEach(element => {
      if (element.metaData && element.metaData.dynamicFormLoading) {
        this.dynamicFormData = element.metaData.dynamicFormLoading;
        if (this.dynamicFormData.storageType == "sessionStorage" && this.dynamicFormData.storageKey) {
          this.dynamicFormLoading = true;
        }
      }
      this.overAllFormFields.push(element);
    });
    if (this.allFormConfigurations[form_name] && this.allFormConfigurations[form_name].length > 0) {
      this.submitingUrl = this.allFormConfigurations[form_name][0].url;
    }
    if (this.submitingUrl) {
      this.service.getBaseURL(this.submitingUrl + this.pageId + '/?depth=1&fields=' + field).subscribe(res => {
        if (this.dynamicFormLoading && res.hasOwnProperty(this.dynamicFormData.key)) {
          let data = {};
          let value = (res[this.dynamicFormData.key].name).toLowerCase();
          value = value.split(' ').join('_');
          data[this.dynamicFormData.key] = value;
          sessionStorage.setItem(this.dynamicFormData.storageKey, JSON.stringify(data));
        }
        if (res) {
          this.formValues[form_name] = res;
          this.loadForm(form_name);
        }
      });
    }
  }

  getFormConfiguration(form_name) {
    if (form_name && form_name != '') {
      this.service.getFormGroupConfiguration(form_name).subscribe(result => {
        this.formLoaderCounter += 1;
        if (result && result.results) {
          this.allFormConfigurations[form_name] = result.results;
          this.getFormValues(form_name);
        }
        if (this.formLoaderCounter % this.activePresetType.length === 0) {
          this.setActiveTabOnload();
        }
      });
    }
  }

  processFormData(fields, preset_code: string) {
    if (this.loaded) {
      fields.forEach(field => {
        if (this.formValues && this.formValues[preset_code]) {
          const key = field.key;
          field.value = this.formValues[preset_code][key];
        }
      });
    } else {
      // load edit data on initial load
      let formFields = this.fieldCS.populateValuesToFormFields(fields, this.formValues[preset_code]);
      fields = this.fieldCS.toFormFieldObjects(formFields);
      // Append custom fields to results
      if (this.formValues[preset_code] && this.formValues[preset_code].hasOwnProperty('customFields')) {
        Object.assign(this.formValues[preset_code], this.formValues[preset_code]['customFields']);
        delete this.formValues[preset_code]['customFields'];
      }
      setTimeout(() => {
        this.fieldCS.setValueToFormControl(this.form, fields, this.formValues[preset_code]);
      }, 200);
    }
    return fields;
  }

  loadToFormControllerArray(processedFields, formArrayName) {
    this.form.addControl(formArrayName, this.fb.array([]));
    this.form.addControl(formArrayName, this.fb.array([]));
    processedFields.forEach(element => {
      (<UntypedFormArray>this.form.controls[formArrayName]).push(this.fieldCS.toFormGroup(element));
    });
    if (processedFields.length === 0) {
      (<UntypedFormArray>this.form.controls[formArrayName]).push(this.arrayGroup);
    }
  }

  loadForm(formName) {
    let formConfig = this.allFormConfigurations[formName];
    if (formConfig && formConfig[0].meta && formConfig[0].meta.hasOwnProperty('dynamicFormLoading')) {
      let dynamicFormLoading = formConfig[0].meta.dynamicFormLoading;
      if (dynamicFormLoading.storageType && dynamicFormLoading.storageType == "sessionStorage" && sessionStorage.hasOwnProperty(dynamicFormLoading.storageKey)) {
        let storageKey = JSON.parse(sessionStorage.getItem(dynamicFormLoading.storageKey));
        formName = formName + '_' + storageKey[dynamicFormLoading.key];
        if (!this.allFormConfigurations.hasOwnProperty(formName)) {
          this.getFormConfiguration(formName);
        }
        formConfig = this.allFormConfigurations[formName];
      }
    }
    if (formConfig) {
      for (let index = 0; index < formConfig.length; index++) {
        const config = formConfig[index];
        if (config && config.isArray) {
          this.isFormArray = true;
          this.formArrayName = config.array_name;
          this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
          if (this.formFields) {
            this.arrayGroup = this.fieldCS.toFormGroup(config.fields);
          }
          if (!this.form.controls[this.formArrayName]) {
            if (config.meta && config.meta['isCustomTab']) {
              this.getCustomTabData(config);
            } else {
              this.loadToFormControllerArray(TargetingUtlity.processFormArrayData(config, config.fields, this.formArrayName, this.formValues), this.formArrayName);
            }
          }
        }
        else if (config) {
          this.isFormArray = false;
          config.field = this.processFormData(config.fields, formName);
          this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
          this.form = this.fieldCS.toExistingGroup(this.form, this.formFields);
        }
      };
    }
  }

  getActiveTab() {
    return this.activePresetType.filter(el => el.form__name === this.activeTabName)[0];
  }

  isTabActive(formName) {
    return formName.includes(this.activeTabName);
  }

  isFormEmpty(formFields = []) {
    let isFormValid = false;
    formFields.some(el => {
      if (this.form.value[el.key]) {
        isFormValid = true;
        return isFormValid;
      }
    });
    return isFormValid;
  }

  showFormMarker(formName) {
    let isFormValid = false;
    if (this.allFormConfigurations[formName] && this.allFormConfigurations[formName][0].isArray) {
      if (this.allFormConfigurations[formName][0].view_name === 'isArrayTargeting') {
        let array_name = this.allFormConfigurations[formName][0].array_name
        let isFormControlValid = false;
        if (this.form && this.form.value && this.form.value[array_name]) {
          this.form.value[array_name].some(val => {
            // check for the first field having valid data and return
            if (!isFormControlValid) {
              Object.keys(val).forEach(key => {
                if (val[key] !== undefined) {
                  if (val[key] !== '' && val[key].length !== 0) {
                    isFormControlValid = true;
                  }
                } else {
                  isFormControlValid = false;
                }
              });
              if (isFormControlValid) { isFormValid = true; }
              return isFormValid;
            }
          });
        }
      }
      return isFormValid;
    } else {
      let formConfig = this.allFormConfigurations[formName];
      if (formConfig?.[0]?.meta?.dynamicFormLoading) {
        let dynamicFormLoading = formConfig[0].meta.dynamicFormLoading;
        if (dynamicFormLoading?.storageType == 'sessionStorage' && sessionStorage.getItem(dynamicFormLoading.storageKey)) {
          let storageKey = JSON.parse(sessionStorage.getItem(dynamicFormLoading.storageKey));
          let newFormName = formName + '_' + storageKey[dynamicFormLoading.key];
          if (this.allFormConfigurations[newFormName]?.length?.fields) {
            formName = newFormName;
          }
        }
      }
      return this.isFormEmpty(this.allFormConfigurations[formName]?.[0]?.fields);
    }
  }

  onSubmit(values: any) {
    this.disableUpdate.emit(true);  
    let customFields = {},customData= false;
    if (values && values?.customFields && Object.keys(values.customFields).length > 0) {
      Object.entries(values.customFields).forEach(([key, value]) => {
        customFields[key] = typeof value == 'object' ? value['id'] : value;
      });
    }
    values['customFields'] = customFields;
    if (this.customTabs.length > 0) {
      this.customTabs.forEach(tab => {
        if (values.hasOwnProperty(tab.fields[0].key)) {
          customData = true;
        }
      });
    }
    if (customData) {
      this.submitCustomFormData(values);
      return;
    }
    if (values) {
      this.service.patchBaseURL(this.submitingUrl, this.pageId, values).subscribe({
        next: (result) => {
          if (result) {
            this.prevTabSelect ? this.getFormValues(this.prevTabSelect) : true;
            this.successToast = this.allFormConfigurations[this.activeTabName][0].success_snackbar.message;
            this.tabSelect ? this.tabSelect = false : this.utilService.setToast(this.successToast, 'success');
            this.disableUpdate.emit(false);
            this.formLoad.emit(true);
          }
        },
        error: (error) => {
          if (error) {
            this.failureToast = this.allFormConfigurations[this.activeTabName][0].error_snackbar.message;
            this.tabSelect ? this.tabSelect = false : this.utilService.setToast(this.failureToast, 'error');
            this.disableUpdate.emit(false);
            this.formLoad.emit(true);
          }
        }
      });
    }
  }
  
  onDelete(index) {
    this.existingArrayValues = this.formValues[this.getActiveTab()['form__name']];
    this.deleteIndex = index;
    this.submit++;
    this.dataShare.setLoaderState({ loading: true });
  }

  submitCustomFormData(values) {
    this.customTabs.forEach(tab => {
      if (values.hasOwnProperty(tab.fields[0].key)) {
        const customTabsValue = values[tab.fields[0].key];
        if (tab.meta && tab.meta['postDataUrl']) {
          if (customTabsValue.length > 0 && this.deleteIndex == -1) {
            customTabsValue.forEach((data, index) => {
              const isNotValid = Object.keys(data).some(el => {
                if (el !== 'id') {
                  return data[el] === undefined || data[el] === null || data[el] === '';
                }
              });
              if (!isNotValid) {
                Object.keys(data).forEach(key => {
                  if (data[key] && data[key].hasOwnProperty("id")) {
                    data[key] = data[key]['id'];
                  }
                });
                data['lead'] = this.pageId;
                this.updateCustomData(tab, data, index > this.orignalCustomTabDataLength - 1);
              }
            });
          } else if (this.deleteIndex > -1) {
            this.deleteIndex = -1;
            let index = this.existingArrayValues[tab.fields[0].key].findIndex(old => !customTabsValue.some(val => old.id === val.id));
            if (index >= 0) {
              this.updateCustomData(tab, this.existingArrayValues[tab.fields[0].key][index], false, true);
              this.existingArrayValues[tab.fields[0].key].splice(index, 1);
            } else {
              this.dataShare.setLoaderState({ loading: false });
            }
          }
        }
      }
    });
  }

  updateCustomData(tab, data, newData = false, deleteItem = false) {
    let key = newData ? 'postBaseURL' : 'patchBaseURL';
    if (!deleteItem) {
      this.service[key](tab.meta['postDataUrl'], newData ? data : data.id, data).subscribe({
        next: (result: any) => {
          if (result) {
            this.getCustomTabData(tab);
            !this.tabSelect ? this.utilService.setToast(tab.success_snackbar.message, 'success') : true;
          }
          return;
        },
        error: (error) => {
          if (error) {
            !this.tabSelect ? this.utilService.setToast(tab.success_snackbar.message, 'success') : true;
          }
          return;
        }
      });
    } else {
      this.service.deleteBaseUrl(tab.meta['postDataUrl'], data.id).subscribe({
        next: () => {
          this.dataShare.setLoaderState({ loading: false });
          this.utilService.setToast("Deleted successfully", 'success');
        },
        error: () => {
          this.dataShare.setLoaderState({ loading: false });
          this.utilService.setToast("Failed to delete", 'error');
        }
      });
    }
  }

  getCustomTabData(config) {
    if (config.meta['getDataUrl']) {
      let index = this.customTabs.findIndex(ele => ele.id == config.id);
      if (this.customTabs.length == 0 || index == -1) {
        this.customTabs.push(config);
      }
      let url = config.meta['getDataUrl'] + this.pageId
      if (config.meta['metaFields']) {
        url = url + '&fields=' + config.meta['metaFields'];
      }
      this.service.getBaseURL(url).subscribe(res => {
        if (res && res.results) {
          let customTabsData = [];
          res.results = res.results.filter(data => {
            let isNotValid = Object.keys(data).some(el => data[el] === undefined || data[el] === null || data[el] === '');
            if (!isNotValid) {
              customTabsData.push(data);
            }
          });
          this.orignalCustomTabDataLength = customTabsData.length;
          let customValue = {}
          if (config.fields.length > 0) {
            customValue[config.fields[0].key] = customTabsData;
          }
          this.formValues[this.formArrayName] = customValue;
          this.loadToFormControllerArray(TargetingUtlity.processFormArrayData(config, config.fields, this.formArrayName, this.formValues), this.formArrayName);
        }
      });
    }
  }

  resetForm() {
    this.loaded = false;
    this.allFormConfigurations = {};
    this.formReloaded = false;
    this.form = this.fieldCS.toFormGroup([]);
    this.formValues = {};
    this.getActivePreset();
  }

  ngOnDestroy() {
    if (this.routeSub) {
      this.routeSub.unsubscribe();
    }
  }


  checkForValidation() {
    let isValid = true;
    isValid = this.fieldCS.checkForValidation(this.form, this.overAllFormFields, []);
    if (isValid) {
      this.disableUpdate.emit(false);
    } else {
      this.disableUpdate.emit(true);
    }
  }

  deleteFormOrderingStateUsingFormOrder(formOrder) {
    this.formFieldOrderingState = this.formFieldOrderingState.filter(el => el.formOrder <= formOrder);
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
    Object.assign(this.previousValues, { [key]: value });
    return false;
  }

  dynamicValueChangeListener() {
    if (this.activeTabName && this.allFormConfigurations && this.allFormConfigurations[this.activeTabName]) {
      this.allFormConfigurations[this.activeTabName].forEach(fields => {
        fields['fields'].forEach(field => {
          if (field['isDynamic'] && this.form && this.form.controls && this.form.controls[field['key']]) {
            this.form.controls[field['key']].valueChanges.subscribe(value => {
              Object.assign(this.currentValues, { [field['key']]: value });
              if (value && ((value.hasOwnProperty('name') && !this.checkIsPreviousSame(field['key'], value['id']))
                || (typeof value === "number" && !this.checkIsPreviousSame(field['key'], value)))) {
                this.fieldCS.removeExistingFormControlUsingKey(this.form, this.dynamicFields);
                this.fields = this.fieldCS.removeExistingFormObjectsUsingKey(this.fields, this.dynamicFields);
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
                this.service.getFormGroupConfiguration(additionalFormName).subscribe((result) => {
                  if (result.results.length > 0) {
                    result.results.forEach(fields => {
                      if (fields.fields[0]) {
                        this.allFormConfigurations[this.activeTabName][0].fields = this.allFormConfigurations[this.activeTabName][0].fields.filter(el => fields.fields[0].key !== el.key);
                      }
                      if (!this.dynamicFields.includes(fields.fields[0].key)) {
                        this.dynamicFields.push(fields.fields[0].key);
                      }

                      this.allFormConfigurations[this.activeTabName][0].fields.splice(1, fields.orderingNumber, fields.fields[0]);
                    });
                  } else {
                    this.allFormConfigurations[this.activeTabName][0].fields = this.allFormConfigurations[this.activeTabName][0].fields.filter(el => !this.dynamicFields.includes(el.key));
                    this.overAllFormFields = this.overAllFormFields.filter(el => !this.dynamicFields.includes(el.key));
                    this.dynamicFields = [];
                  }
                  this.getFormValues(this.activeTabName);
                  this.setFormOrderingState(this.allFormConfigurations[this.activeTabName]);
                });
              }
            });
          }
        });
      });
    }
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
}