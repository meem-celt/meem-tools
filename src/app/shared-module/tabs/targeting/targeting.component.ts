import { Component, Input, Output, EventEmitter, SimpleChanges, OnInit, OnChanges, OnDestroy, ElementRef } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, UntypedFormArray } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from '../../custom-forms/_service/field-control.service';
import { bottomHalfLoadingAnimation } from '../../_shared-utility/skelton-loader/dataLoadingAnimations';
import * as uuid from 'uuid';
import { ActivatedRoute, Router } from '@angular/router';
import { TargetingUtlity } from './targeting.utility';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Subscription } from 'rxjs';
import { UtilsService } from 'src/app/_services/utils.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { TargetingSummaryComponent } from '../../targeting-summary/targeting-summary.component';

@Component({
  selector: 'app-targeting',
  templateUrl: './targeting.component.html',
  styleUrls: ['./targeting.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class TargetingComponent implements OnInit, OnChanges, OnDestroy {
  @Output() targetingDataChange = new EventEmitter<{}>();
  @Output() processedTargetingDataChange = new EventEmitter<{}>();
  @Output() formLoad = new EventEmitter<boolean>();
  @Output() disableUpdate = new EventEmitter<boolean>();
  @Output() isFormDisplayDataHidden = new EventEmitter<boolean>();
  @Output() isOverallTargetingValid = new EventEmitter<boolean>();
  @Input() targetingData: any;
  @Input() preset: any;
  @Input() isReset;
  @Input() isDuplicateData;
  @Input() isUpdate: number = 0;
  @Input() reset = 0;
  @Input() insideWizard: boolean;
  @Input() presetShowDropDown = false;
  @Input() submitTrigger;
  @Input() submitWithoutErrorField;
  @Input() targetingType;
  @Input() adServer;
  @Input() loaderPosition: number = 50;
  @Input() isSimulationTargeting: Boolean;
  @Input() isDisableClickOnTargeting = false;
  @Input() mini = false;
  formGroupInValid: boolean = false;
  activePresetType: any = [];
  allFormConfigurations: any = {};
  form: UntypedFormGroup;
  formFields: any[];
  isFormArray: boolean;
  formArrayName: string;
  arrayGroup: UntypedFormGroup;
  activeTabName: string;
  formLoaded = false;
  formValues: {} = {};
  tempCount = 0;
  loaded = false;
  formLoaderCounter = 0;
  formReloaded = true;
  tabName: string;
  firstTabToLoadInfo = {};
  keyValuesTargeting;
  dayPartTargetingValues;
  timeZoneValue;
  public keyValue: UntypedFormArray;
  public keyValueForm: UntypedFormGroup;
  isInvalid = false;
  targetingId;
  reloadSubscription: Subscription;
  showPresetDropDown = false;
  disabled = false;
  isLoadOnce = false;
  isTargeting:boolean = true;
  isTargetingValid = false;
  fieldError: boolean = false;
  errorPresetType: string;
  fieldErrorDetails: any;
  permission: string;
  constructor(private service: ApiService,
    private fieldCS: FieldControlService,
    private router: Router,
    private dataShare: DataShareService,
    private fb: UntypedFormBuilder,
    private route: ActivatedRoute,
    private utilService: UtilsService,
    private modalService: BsModalService,
    private el: ElementRef) {
    this.formValues = new Object();
    this.form = this.fieldCS.toFormGroup([]);

    this.dataShare.getTargetingTabSelected().subscribe(res => {
      if(res) {
        this.isFormDisplayDataHidden.emit(false);
        this.onTabSelect(res['code'],res['name']);
        this.getSubmissionData();
      }
    });

    this.reloadSubscription = this.dataShare.getReloadTargeting().subscribe(result => {
      if (result && this.router && this.router.url && (this.router.url.split('/').includes('goalDetail')
        || this.router.url.split('/').includes('lineItemDetail'))) {
        this.loaded = false;
        this.isLoadOnce = false;
        this.formReloaded = false;
        this.initializeData();
        this.getActivePreset();
      }
    });
  }

  ngOnInit() {
    if (this.insideWizard) {
      this.dataShare.setLoaderState({ loading: true, loaderPosition: this.loaderPosition });
    }
    this.dataShare.getPermission().subscribe(permission => {
      this.permission = permission;
    });
    this.initializeData();
  }

  initializeData() {
    this.route.params.subscribe(params => {
      this.targetingId = params['id'];
    });
    this.isLoadOnce = false;
    this.initializeRequiredAPIToCache();
  }

  initializeRequiredAPIToCache() {
    this.service.getWeekDays().subscribe();
  }


  ngOnChanges(changes: SimpleChanges) {
    if (changes.targetingData) {
      if (this.adServer && !this.preset) {
        this.preset = `targeting_${this.targetingType}_${this.adServer}`;
      }

      this.targetingData = changes.targetingData.currentValue ? changes.targetingData.currentValue : {};
      this.formLoaderCounter = 0;
      this.form = this.fieldCS.toFormGroup([]);

      if (!this.isLoadOnce) {
        this.getActivePreset();
        this.isLoadOnce = true;
      }
    }

    if (changes.isReset && changes.isReset.currentValue) {
      if (changes.isReset.currentValue) {
        this.resetForm();
      }
    }

    if (changes?.isUpdate?.currentValue && changes.isUpdate.currentValue !== changes.isUpdate.previousValue) {
      if(!changes.isUpdate.firstChange){
        this.onSubmit(false);
      }
    }

    if (changes.reset && changes.reset.currentValue !== changes.reset.previousValue && !changes.reset.firstChange) {
      this.getSubmissionData();
    }

    if (changes.submitTrigger &&
      changes.submitTrigger.currentValue !== changes.submitTrigger.previousValue && !changes.submitTrigger.firstChange) {
        this.getSubmissionData();
    }

    if (changes.submitWithoutErrorField && !changes.submitWithoutErrorField.firstChange 
      && changes.submitWithoutErrorField.currentValue !== changes.submitWithoutErrorField.previousValue) {
        this.getSubmissionData(true);
    }
  }

  getSubmissionData(doNoValidation: boolean = false) {
    if(doNoValidation) {
      this.fieldError = false;
    } else {
      this.checkForErrors();
    }
    if (!this.fieldError) {
      switch (this.targetingType || this.preset) {
        case 'goal':
        case 'proposalLineItemTargetingPreset':
        case 'goalTargetingBulkEditPreset':
        case 'proposalLineItemTargetingBulkEditPreset':
        case 'goal_simulation':
          this.targetingDataChange.emit(
            TargetingUtlity.getSubmissionDataForGoalTargeting(
              this.targetingId, this.activePresetType, this.allFormConfigurations,
              this.form, this.formValues, this.keyValuesTargeting,
              this.dayPartTargetingValues, this.timeZoneValue, this.insideWizard, this.service));
          this.processedTargetingDataChange.emit(
            TargetingUtlity.getSubmissionDataForGoalTargeting(
              this.targetingId, this.activePresetType, this.allFormConfigurations,
              this.form, this.formValues, this.keyValuesTargeting,
              this.dayPartTargetingValues, this.timeZoneValue));
          break;
        case 'ad':
          this.targetingDataChange.emit(
            TargetingUtlity.getSubmissionDataForAdTargeting(
              this.targetingId, this.activePresetType, this.allFormConfigurations,
              this.form, this.formValues, this.insideWizard, this.service));
          this.processedTargetingDataChange.emit(
            TargetingUtlity.getSubmissionDataForAdTargeting(
              this.targetingId, this.activePresetType, this.allFormConfigurations,
              this.form, this.formValues));
        break;
        case 'lineItemTargetingBulkEditPreset':
        case 'LineItemTargetingPreset':
          this.targetingDataChange.emit(
            TargetingUtlity.getSubmissionDataForLineItemTargeting(this.form, this.allFormConfigurations, true));
          this.processedTargetingDataChange.emit(
            TargetingUtlity.getSubmissionDataForLineItemTargeting(this.form, this.allFormConfigurations));
          break;
        case 'lineItem_simulation_GAM':
        case 'lineItem_simulation_DFP':
        case 'lineItem_simulation_Invidi':
          this.targetingDataChange.emit(
            TargetingUtlity.getSubmissionDataForLineItemTargeting(this.form, this.allFormConfigurations, true));
          this.processedTargetingDataChange.emit(
            TargetingUtlity.getSubmissionDataForLineItemTargeting(this.form, this.allFormConfigurations));
          break;
        default:
          break;
      }
    }
  }

  setActiveTabOnload() {
    setTimeout(() => {
      this.onTabSelect(this.firstTabToLoadInfo['preset'], this.firstTabToLoadInfo['name']);
      this.dataShare.setLoaderState({ loading: false });
      this.loaded = true;
      this.formReloaded = true;
      this.formLoad.emit(!this.formGroupInValid);
    }, 2000);
  }

  getActivePreset() {
    this.service.getTabMenuList(this.preset).subscribe(result => {
      if (result && result.length > 0) {
        this.activePresetType = result.sort(function (first, second) { return first.orderingNumber - second.orderingNumber; });
        const presets = this.activePresetType.map(f => f.code).filter(f => f.length > 0);
        this.firstTabToLoadInfo['preset'] = this.activePresetType[0].code;
        this.firstTabToLoadInfo['name'] = this.activePresetType[0].displayName ? this.activePresetType[0].displayName : this.activePresetType[0].name;
        let lastItem = presets.length;
        for (let i = 0; i < lastItem; i++) {
          const preset = presets[i];
          const presetFormId = this.activePresetType.filter(f => f.code === preset)[0].form;
          const presetForm = this.activePresetType.filter(f => f.code === preset)[0].form__name;
          const presetMeta = this.activePresetType.filter(f => f.code === preset)[0].meta;
          if(typeof(presetMeta)=== 'object' && presetMeta?.parentKey &&
            presetMeta?.displayNameKey && this.targetingData?.[presetMeta.parentKey]?.[presetMeta.displayNameKey])  {
              const value = this.targetingData[presetMeta.parentKey][presetMeta.displayNameKey];
              this.targetingData[presetMeta.displayNameKey] = value;
              delete this.targetingData[presetMeta.parentKey];
          }
          if (preset) {
            this.getFormConfiguration(presetForm, preset, presetFormId, i == lastItem - 1 ? true : false,i);
          }
        }
      }
    });
  }

  getFormConfiguration(form_code, form_name, form__id, isLastForm, index) {
    if (form_name && form_name != '' && form_code && form_code !== '') {
      this.service.getFormGroupConfigurationByFormNameAndId(form_code, form__id).subscribe(result => {
        this.formLoaderCounter += 1;
        if (result && result.results) {
          this.allFormConfigurations[form_name] = result.results;
          if (this.targetingData && this.targetingData.includedTargetingPresets && this.targetingData.excludedTargetingPresets) {
            let include = this.targetingData.includedTargetingPresets.filter(el => el.type.code === form_name);
            let exclude = this.targetingData.excludedTargetingPresets.filter(el => el.type.code === form_name);
            result.results[0] && result.results[0].fields.forEach(key => {
              if (key.metaData && key.metaData.type) {
                if (!this.targetingData[form_name]) {
                  this.targetingData[form_name] = {}
                }
                if (key.metaData.type === 'include') {
                  this.targetingData[form_name][key.key] = include;
                } else if (key.metaData.type === 'exclude') {
                  this.targetingData[form_name][key.key] = exclude;
                } else if (key.metaData.type === 'allInclude') {
                  let data = this.targetingData.includedTargetingPresets.filter(el => el.type.code === key.key);
                  this.targetingData[form_name][key.key] = data;
                }
              }
            });
          }
          if ("lineItemFrequencyCaps" in this.targetingData) {
            this.targetingData["frequencytable"] = this.targetingData.lineItemFrequencyCaps;
          }
          this.getFormValues(form_name);
          if (this.targetingData && !this.targetingData.hasOwnProperty(form_name)) {
            let fields = this.allFormConfigurations[form_name][0] ? this.allFormConfigurations[form_name][0].fields.map(el => el.key) : [];
            if (!this.formValues[form_name]) {
              this.formValues[form_name] = null;
            }
            if (fields.length > 0) {
              fields.forEach(field => {
                if (this.targetingData && this.targetingData[field]) {
                  if (!this.formValues[form_name]) {
                    this.formValues[form_name] = {};
                  }
                  this.formValues[form_name][field] = this.targetingData[field];
                }
              });
            }
          }
          /* For Invidi Custom Paramter Targeting */
          if ("custom_parameter_targeting" in this.targetingData && this.targetingData["custom_parameter_targeting"].length > 0) {
            result.results[0] && result.results[0].fields.forEach(key => {
              if (key.metaData.type === 'include') {
                let form_data = this.targetingData["custom_parameter_targeting"].find(item => item.parameterName === form_name);
                let values = form_data && form_data.rules ? form_data.rules.filter(item => item.ruleType === 'AT_LEAST_ONE_OF') : [];
                if (this.formValues[form_name]) {
                  this.formValues[form_name][key.key] = values;
                }
              } else if (key.metaData.type === 'exclude') {
                let form_data = this.targetingData["custom_parameter_targeting"].find(item => item.parameterName === form_name);
                let values = form_data && form_data.rules.filter(item => item.ruleType === 'NONE_OF');
                if (this.formValues[form_name]) {
                  this.formValues[form_name][key.key] = values;
                }
              } else if (key.metaData.type === 'ignoreParent') {
                let form_data = this.targetingData["custom_parameter_targeting"].find(item => item.parameterName === form_name);
                if (form_data && form_data['ignoreParent']) {
                  if (this.formValues[form_name]) {
                    this.formValues[form_name][key.key] = form_data.ignoreParent;
                  }
                }
              }
            })
          }
          this.loadForm(form_name);
          this.showFormMarker(form_name, isLastForm);
        }
        if (this.formLoaderCounter % this.activePresetType.length === 0) {
          this.setActiveTabOnload();
        }
      });
    }
  }

  appendForm(formFields: any, form: UntypedFormGroup, formArrayName: string) {
    var addForm = false;
    if (formArrayName && (formArrayName != "") && form) {
      if (form.get(formArrayName)) {
        addForm = true;
      }
    }
    if (form && formFields && (formArrayName == "")) {
      for (let index = 0; index < formFields.length; index++) {
        const element = formFields[index];
        if (form.get(element.key)) {
          addForm = true;
        }
        else {
          addForm = false;
          break;
        }
      }
    }
    return addForm;
  }

  isTabActive(formName) {
    return formName === this.activeTabName;
  }

  isShowTabRequired(formName) {
    return this.allFormConfigurations[formName] && this.allFormConfigurations[formName][0] && this.allFormConfigurations[formName][0].meta && this.allFormConfigurations[formName][0].meta['showIsRequired'];
  }

  getActiveTab() {
    return this.activePresetType.filter(el => el.code === this.activeTabName)[0];
  }

  getFormValues(preset) {
    if (this.targetingData) {
      if (preset in this.targetingData) {
        this.formValues[preset] = this.targetingData[preset];
      }
    }
  }

  processFormData(fields, preset_code: string) {
    fields.forEach(field => {
      if (this.formValues && this.formValues[preset_code]) {
        const key = field['metaData'] && field['metaData']['replaceKeyWith'] ? field['metaData']['replaceKeyWith'] : field.key;
        field.value = this.formValues[preset_code][key];
      }
    });
    return fields;
  }

  createKeyValue(): UntypedFormGroup {
    return this.form.get(this.formArrayName)['controls'][0];
  }

  loadToFormControllerArray(processedFields, formArrayName) {
    this.form.addControl(formArrayName, this.fb.array([]));
    if (formArrayName === 'keyValueTargeting') {
      this.keyValueForm = this.fb.group({
        keyValueTargeting: this.fb.array([this.form.get(formArrayName)['controls'][0]])
      });
      processedFields.forEach((keyValueSection, index) => {
        if (index === 0) {
          keyValueSection.forEach((element) => {
            (<UntypedFormArray>this.keyValueForm.controls['keyValueTargeting']).push(this.fieldCS.toFormGroup(element));
          });
          const array = this.keyValueForm.get('keyValueTargeting') as UntypedFormArray;
          array.removeAt(0);
        } else {
          const id = uuid.v4();
          this.keyValueForm.addControl(id, this.fb.array([this.createKeyValue()]));
          keyValueSection.forEach(element => {
            (<UntypedFormArray>this.keyValueForm.controls[id]).push(this.fieldCS.toFormGroup(element));
          });
          const array = this.keyValueForm.get(id) as UntypedFormArray;
          array.removeAt(0);
        }
      });
    } else {
      this.form.addControl(formArrayName, this.fb.array([]));
      processedFields.forEach(element => {
        (<UntypedFormArray>this.form.controls[formArrayName]).push(this.fieldCS.toFormGroup(element));
      });
      if (processedFields.length === 0) {
        (<UntypedFormArray>this.form.controls[formArrayName]).push(this.arrayGroup);
      }
    }
  }

  loadForm(formName) {
    const formConfig = this.allFormConfigurations[formName];
    if (formConfig) {
      for (let index = 0; index < formConfig.length; index++) {
        const config = formConfig[index];
        if (config && config.isArray) {
          this.isFormArray = true;
          this.formArrayName = config.array_name;
          this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
          this.formFields = this.fieldCS.setDisabledOnUpdate(this.formFields, false, this.permission);
          if (this.formFields) {
            this.arrayGroup = this.fieldCS.toFormGroup(config.fields);
          }
          if (!this.form.controls[this.formArrayName]) {
            this.loadToFormControllerArray(TargetingUtlity.processFormArrayData(config, config.fields, this.formArrayName, this.formValues), this.formArrayName);
          }
        }
        else if (config) {
          this.isFormArray = false;
          if (formName === 'trackersAndUrl') {
            config.field = TargetingUtlity.processTrackerAndURL(config.fields, this.targetingData);
          } else if (formName === 'contentTargeting') {
            config.field = TargetingUtlity.processContentTargeting(config.fields, this.targetingData);
          } else if (config.meta && config.meta["custom_parameter_targeting"]){
            config.field = TargetingUtlity.processCustomParameterTargeting(config.fields, this.targetingData, formName);
          } else {
            config.field = this.processFormData(config.fields, formName);
          } 
          this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
          this.formFields = this.fieldCS.setDisabledOnUpdate(this.formFields, false, this.permission);
          this.form = this.fieldCS.toExistingGroup(this.form, this.formFields);
        }
      };
    }
  }

  onTabSelect(form_name, name) {
    if (form_name) {
      this.formFields = null;
      this.activeTabName = form_name;
      this.tabName = name;
      if (form_name === this.activeTabName) {
        this.loadForm(form_name);
      }
      if(this.isSimulationTargeting) {
        let simulationTargetingData = {
          'targetingId' : this.targetingId,
          'activePresetType' : this.activePresetType,
          'allFormConfigurations' : this.allFormConfigurations,
          'form' : this.form,
          'formValues' : this.formValues,
          'activeTabName': this.activeTabName
        }
         this.dataShare.toggleSimulationTargetingData(simulationTargetingData);
      }
    }
  }

  isFormLoaded(formName) {
    if (this.form.controls.hasOwnProperty(formName)) {
      return this.form.controls[formName];
    }
  }

  isFormEmpty(formFields) {
    let isFormValid = false;
    formFields.some(el => {
      if (this.form.value[el.key] && this.form.value[el.key].length) {
        isFormValid = true;
        return isFormValid;
      }
    });
    return isFormValid;
  }

  checkIfFormValueRequired(formName, isFormValid) {
    if (this.isShowTabRequired(formName)) {
      switch (this.insideWizard) {
        case (undefined):
          this.disableUpdate.emit(!isFormValid);
          break;
        case (this.insideWizard):
          this.formLoad.emit(isFormValid);
          this.formGroupInValid = !isFormValid;
          break;
      }
    }
  }

  showFormMarker(formName, index?) {
    let isFormValid = false;
    if(index) {
      this.isOverallTargetingValid.emit(this.isTargetingValid)
      this.isTargetingValid = false;
    }
    if (this.allFormConfigurations[formName][0] && this.allFormConfigurations[formName][0].isArray) {
      let length;
      if (this.allFormConfigurations[formName][0].view_name === 'isArrayTargeting') {
        let isFormControlValid = false;
        if (this.form && this.form.value && this.form.value[formName]) {
          this.form.value[formName].some(val => {
            // check for the first feild having valid data and return
            if (!isFormControlValid) {
              Object.keys(val).forEach(key => {
                if (val[key] !== undefined && val[key] !== null && val[key] !== '' && val[key].length !== 0) {
                    isFormControlValid = true;
                } else {
                  isFormControlValid = false;
                }
              });
              if (isFormControlValid) { isFormValid = true; }
              return isFormValid;
            }
          });
        }
      } else if (formName === 'keyValueTargeting') {
        if (this.formValues["keyValueTargeting"] && !this.keyValuesTargeting) {
          if (this.formValues["keyValueTargeting"].length > 0) { isFormValid = true; }
        } else {
          if (this.keyValuesTargeting) {
            if (!isFormValid) {
              this.keyValuesTargeting.some(element => {
                let sectionKeyValue = [];
                element.data.some(data => {
                  sectionKeyValue = TargetingUtlity.setKeyValueForSubmission(data.value, sectionKeyValue);
                  if (sectionKeyValue.length >= 1) {
                    return isFormValid = true;
                  }
                });
                if (isFormValid) { return isFormValid; }
              });
            }
          }
        }
      } else if (formName === 'dayPartTargeting') {
        if (this.formValues["dayPartTargeting"] && this.formValues["dayPartTargeting"].dayParts && !this.dayPartTargetingValues) {
          length = this.formValues["dayPartTargeting"].dayParts.length;
          if (length > 0) { isFormValid = true; }
        } else {
          if (this.dayPartTargetingValues) {
            this.dayPartTargetingValues.some(element => {
              if (element.days.length > 0) {
                return isFormValid = true;
              }
            });
          }
        }
      } else if (formName === 'ipRules' || formName === 'userAgentRules') {
        if (this.formValues[formName] && this.formValues[formName].length > 0) {
          return isFormValid = true;
        }
      }
      if(isFormValid) {
        this.isTargetingValid =  isFormValid;
      }
      return isFormValid;
    } else {
      if (formName === 'trackersAndUrl') {
        //isFormValid = this.isFormEmpty(this.allFormConfigurations[formName][0].fields);
        isFormValid = Boolean(this.form.value['subBrand'] ? this.form.value['subBrand'].length : false)
          || Boolean(this.form.value['estimatedReach'] ? this.form.value['estimatedReach'].length : false)
          || Boolean(this.form.value['clickThroughURL'] ? this.form.value['clickThroughURL'].length : false)
          || Boolean(this.form.value['trackerOption'] ? this.form.value['trackerOption'].length : false);
      } else if (formName === 'contentTargeting') {
        isFormValid = Boolean(this.form.value['include'] ? this.form.value['include'].length : false)
          || Boolean(this.form.value['exclude'] ? this.form.value['exclude'].length : false)  
      } else {
        isFormValid = this.isFormEmpty(this.allFormConfigurations[formName][0] ? this.allFormConfigurations[formName][0].fields : []);
        this.checkIfFormValueRequired(formName, isFormValid);
      }
      if(isFormValid) {
        this.isTargetingValid =  isFormValid;
      }
      return isFormValid;
    }
  }

  setToast(msg, type) {
    this.formLoad.emit(true);
    this.utilService.setToast(msg, type);
  }

  scrollTo(el: Element): void {
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  checkForErrors() {
    this.fieldError = false;
    let filteredObjects = Object.keys(this.form.controls).filter(control_name => this.form.controls[control_name]['status'] == 'INVALID');
    if (filteredObjects.length > 0 && this.form && this.form.controls[filteredObjects[0]].hasOwnProperty('controls')) {
      filteredObjects.forEach(element => {
        this.form.controls[element].markAsTouched();
      });
      let controlledObject = this.form.controls[filteredObjects[0]];
      let errorFields = Object.entries(controlledObject['controls'][0]['controls']).filter(([key, value]) => value['status'] == 'INVALID');
      errorFields.length > 0 ? filteredObjects[0] = errorFields[0][0] : '';
    }
    Object.entries(this.allFormConfigurations).forEach(([menu, form]: any) => {
      if (form.length > 0) {
        let index = form[0].fields.findIndex(ele => ele.key == filteredObjects[0]);
        if (index > -1) {
          this.fieldErrorDetails = form[0].fields[index];
          this.fieldError = true;
          this.errorPresetType = menu;
          return true;
        }
      }
    });
    if (this.fieldError) {
      this.onTabSelect(this.errorPresetType, this.errorPresetType);
      this.utilService.setToast(this.fieldErrorDetails.label + " is required field !", "error");
      setTimeout(() => {
        const firstElementWithError = this.el.nativeElement.querySelector('#' + filteredObjects[0]);
        this.scrollTo(firstElementWithError);
      }, 100);
    }
  }

  onSubmit(formWizard) {
    this.checkForErrors();
    if (!this.fieldError) {
      if (this.targetingType === 'goal') {
        this.disableUpdate.emit(true);
        let submissionData = TargetingUtlity.getSubmissionDataForGoalTargeting(this.targetingId, this.activePresetType, this.allFormConfigurations,
          this.form, this.formValues, this.keyValuesTargeting, this.dayPartTargetingValues, this.timeZoneValue, this.insideWizard, this.service);
        this.service.setGoalTargetingData(submissionData['targetingJSON'], this.targetingId).subscribe(result => {
          if (result) {
            this.disableUpdate.emit(false);
            this.targetingDataChange.emit(true);
            this.setToast('Goal targeting has been updated', 'success');
          }
        }, err => {
          this.disableUpdate.emit(false);
          this.setToast('Goal targeting has not been updated', 'error');
        });
      } else if (this.preset === "proposalLineItemTargetingPreset") {
        this.disableUpdate.emit(true);
        let submissionData = TargetingUtlity.getSubmissionDataForGoalTargeting(this.targetingId, this.activePresetType, this.allFormConfigurations,
          this.form, this.formValues, this.keyValuesTargeting, this.dayPartTargetingValues, this.timeZoneValue, this.insideWizard, this.service);
        this.service.postProposalLineItemTargeting(this.targetingId, submissionData['targetingJSON']).subscribe(result => {
          if (result) {
            this.disableUpdate.emit(false);
            this.targetingDataChange.emit(true);
            this.setToast('Proposal LineItem targeting has been updated', 'success');
          }
        }, err => {
          this.disableUpdate.emit(false);
          this.setToast('Proposal LineItem targeting has not been updated', 'error');
        });
      } else if (this.targetingType === 'ad') {
        this.disableUpdate.emit(true);
        let submissionData = TargetingUtlity.getSubmissionDataForAdTargeting(this.targetingId, this.activePresetType, this.allFormConfigurations,
          this.form, this.formValues, this.insideWizard, this.service);
        this.service.setAdTargetingData(submissionData['targetingJSON'], this.targetingId).subscribe(result => {
          if (result) {
            this.disableUpdate.emit(false);
            this.targetingDataChange.emit(true);
            this.setToast('Ad targeting has been updated', 'success');
          }
        }, err => {
          this.disableUpdate.emit(false);
          this.setToast('Ad targeting has not been updated', 'error');
        });
      } else if (this.targetingType === 'campaign') {
        this.disableUpdate.emit(true);
        this.service.getCheckboxOptions('vpOverrideOptions').subscribe(result => {
          if (result) {
            let submissionData = TargetingUtlity.getSubmissionDataForCampaignTargeting(this.form.value, result.results);
            this.service.patchCampaign(submissionData, this.targetingId).subscribe(response => {
              if (response) {
                this.disableUpdate.emit(false);
                this.targetingDataChange.emit(true);
                this.setToast('Campaign targeting has been updated', 'success');
              }
            }, err => {
              this.disableUpdate.emit(false);
              this.setToast('Campaign targeting has not been updated', 'error');
            })
          }
        })
      } else {
        let submissionData = TargetingUtlity.getSubmissionDataForLineItemTargeting(this.form, this.allFormConfigurations);
        if (submissionData && submissionData['targetingJSON'] && this.targetingData.id) {
          this.disableUpdate.emit(true);
          this.service.patchLineItem(this.targetingData.id, submissionData['targetingJSON']).subscribe(result => {
            if (result) {
              this.disableUpdate.emit(false);
              this.targetingData = result;
              this.targetingDataChange.emit(result);
              this.setToast('Line item targeting has been updated', 'success');
            }
          }, err => {
            this.disableUpdate.emit(false);
            this.setToast('Line item targeting could not be updated', 'error');
          });
        }
      }
    }
  }

  isContentTreeTargeting(formFields) {
    if (formFields) {
      let found = false;
      formFields.forEach(field => {
        if (field.metaData && field.metaData['isContentTargeting']) {
          return found = true;
        }
      })
      return found;
    }
  }

  isInvidiGlobalTargeting(formFields) {
    if (formFields) {
      let found = false;
      formFields.forEach(field => {
        if (field.key === 'vpOverrideOptions') {
          found = true;
        }
      });
      return found;
    }
  }

  isTrackerAndUrl(formFields) {
    if (formFields) {
      let found = false;
      formFields.forEach(field => {
        if (field.key === 'trackerOption') {
          found = true;
        }
      });
      return found;
    }
  }

  getkeyValuesTargeting(value) {
    this.keyValuesTargeting = value;
  }

  getdayPartTargeting(value) {
    this.dayPartTargetingValues = value;
  }

  getTimeZone(value) {
    this.timeZoneValue = value;
  }

  isFormValid(value) {
    if (value) {
      this.isInvalid = true;
    } else {
      this.isInvalid = false;
      this.formLoad.emit(true);
    }
  }

  getExcludingParamsValue(formMeta) {
    this.formFields.forEach(form => {
      if (form.key !== formMeta.filterName) {
        if (form.metaData) {
          if (form.metaData.filterName === form.key) {
            if (formMeta.includeControlValues) {
              let excludeValues = formMeta.includeControlValues.filter(function (obj) { return form.metaData.excludeControlValues.indexOf(obj) == -1; });
              form.metaData.excludeControlValues.push(...excludeValues);
            } else if (formMeta.excludeControlValues) {
              const index = form.metaData.excludeControlValues.indexOf(formMeta.excludeControlValues[0]);
              if (index > -1) { form.metaData.excludeControlValues.splice(index, 1); }
            }
          }
        }
      }
    });
  }

  resetFormData(data) {
    this.targetingData = data;
    this.form = this.fieldCS.toFormGroup([]);
    this.keyValuesTargeting = '';
    this.dayPartTargetingValues = '';
    this.formValues = {};
    this.getActivePreset();
  }

  resetForm() {
    this.formReloaded = false;
    if (!this.targetingId && !this.targetingData?.lineItem?.id) {
      this.resetFormData({});
      if (this.isSimulationTargeting) {
        this.dataShare.toggleSimulationTargetingData({ 'reloadTargeting': true });
      }
      return;
    }
    if (this.targetingType === 'goal' || this.preset === "proposalLineItemTargetingPreset" || this.targetingType === 'goal_simulation') {
      if (this.targetingId) {
        this.service.getGoalTargetingData(this.targetingId).subscribe(result => {
          this.resetFormData(result);
        });
      }
    } else if (this.targetingType === 'campaign') {
      let params = {};
      params['show_all_fields'] = 'true';
      params['depth'] = 2;
      this.service.getCampaign(this.targetingId.toString() + '/', params).subscribe(result => {
        this.targetingData = result;
        this.adServer = result['adServer'] && result['adServer'][0];
        this.form = this.fieldCS.toFormGroup([]);
        this.formValues = {};
        this.setActiveTabOnload();
      });
    } else if(this.preset.includes('lineItem_simulation')) {
      this.targetingData = {};
      this.form = this.fieldCS.toFormGroup([]);
      this.formValues = {};
      this.getActivePreset();
      this.dataShare.toggleSimulationTargetingData({ 'reloadTargeting': true });
    } else {
      this.service.getTargetingTabLineItemDetails(this.targetingData.lineItem.id).subscribe(results => {
        if (results && results.lineItemDetails) {
          this.targetingData = results.lineItemDetails;
          this.form = this.fieldCS.toFormGroup([]);
          this.formValues = {};
          this.getActivePreset();
        }
      });
    }
  }

  showSummary() {
    let targetingData: any;

    switch (this.targetingType || this.preset) {
      case 'goal':
      case 'proposalLineItemTargetingPreset':
      case 'goalTargetingBulkEditPreset':
      case 'proposalLineItemTargetingBulkEditPreset':
      case 'goal_simulation':
        targetingData = TargetingUtlity.getSubmissionDataForGoalTargeting(
          this.targetingId, this.activePresetType, this.allFormConfigurations,
          this.form, this.formValues, this.keyValuesTargeting,
          this.dayPartTargetingValues, this.timeZoneValue, this.insideWizard, this.service);
        break;
      case 'lineItemTargetingBulkEditPreset':
      case 'LineItemTargetingPreset':
      case 'lineItem_simulation':
        targetingData = TargetingUtlity.getSubmissionDataForLineItemTargeting(this.form, this.allFormConfigurations, true);
        break;
      default:
        break;
    }

    targetingData = targetingData['targetingJSON'];
    this.modalService.show(TargetingSummaryComponent, { id: 25, class: 'modal-targeting modal-dialog-centered modal-fit-content', 
      initialState: { summaryData: targetingData, darkMode: true, header: 'Targeting Summary', preset: this.preset, isModal: true } });
    document.getElementsByClassName('modal-targeting')[0].parentElement.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
  }

  ngOnDestroy() {
    this.reloadSubscription.unsubscribe();
  }
}
