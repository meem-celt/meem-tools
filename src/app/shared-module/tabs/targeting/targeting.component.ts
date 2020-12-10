import { Component, OnInit, Input, Output, EventEmitter, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { FormGroup, FormBuilder, FormArray } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from '../../custom-forms/_service/field-control.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { bottomHalfLoadingAnimation } from '../../_shared-utility/skelton-loader/dataLoadingAnimations';
import * as uuid from 'uuid';
import { ActivatedRoute } from '@angular/router';
import { TargetingUtlity } from './targeting.utility';

@Component({
  selector: 'app-targeting',
  templateUrl: './targeting.component.html',
  styleUrls: ['./targeting.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class TargetingComponent {
  @Output() public targetingDataChange = new EventEmitter<boolean>();
  @Output() public formLoad = new EventEmitter<boolean>();
  activePresetType: any = [];
  allFormConfigurations: any = {};
  form: FormGroup;
  formFields: any[];
  isFormArray: boolean;
  formArrayName: string;
  arrayGroup: FormGroup;
  activeTabName: string;
  formLoaded = false;
  formValues: {} = {};
  tempCount = 0;
  @Input() targetingData: any;
  @Input() preset: any;
  @Input() isReset;
  @Input() isUpdate: boolean = false;
  loaded = false;
  formLoaderCounter = 0;
  formReloaded = true;
  tabName: string;
  firstTabToLoadInfo = {};
  keyValuesTargeting;
  dayPartTargetingValues;
  timeZoneValue;
  public keyValue: FormArray;
  public keyValueForm: FormGroup;
  isInvalid = false;
  targetingId;

  constructor(private service: ApiService,
    private fieldCS: FieldControlService,
    private fb: FormBuilder,
    private cdr : ChangeDetectorRef,
    private route: ActivatedRoute,
    private snackbarService:SnackbarService) {
    this.formValues = new Object();
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.targetingId = params['id'];
    });
  }


  ngOnChanges(changes: SimpleChanges) {
    if (changes.targetingData && changes.targetingData.currentValue) {
      this.targetingData = changes.targetingData.currentValue;
      this.formLoaderCounter = 0;
      this.form = this.fieldCS.toFormGroup([]);
      this.getActivePreset();
    }

    if (changes.isReset && changes.isReset.currentValue) {
      if (changes.isReset.currentValue) {
        this.resetForm();
      }
    }
    if (changes.isUpdate && changes.isUpdate.currentValue) {
      if (changes.isUpdate.currentValue) {
        this.onSubmit();
      }
    }
  }

  setActiveTabOnload() {
    setTimeout(() => {
      console.log()
      this.onTabSelect(this.firstTabToLoadInfo['preset'],this.firstTabToLoadInfo['name']);
      this.loaded = true;
      this.formReloaded = true;
      this.formLoad.emit(true);
    }, 500);
  }


  getActivePreset() {
    this.getFormValues();
    this.service.getTabMenuList(this.preset).subscribe(result => {
      this.activePresetType = result.sort(function (first, second) { return first.orderingNumber - second.orderingNumber; });
      const presets = this.activePresetType.map(f => f.form__name).filter(f=>f.length > 0);
      this.firstTabToLoadInfo['preset'] = this.activePresetType[0].form__name;
      this.firstTabToLoadInfo['name'] = this.activePresetType[0].name;
      let lastItem = presets.length;
      for (let i = 0; i < presets.length; i++) {
        const preset = presets[i];
        if (preset) {
          this.getFormConfiguration(preset, i == lastItem-1 ? true : false);
        }
      }
    });
  }

  getFormConfiguration(form_name, isLastForm) {
    if (form_name && form_name != '') {
      this.service.getFormGroupConfiguration(form_name).subscribe(result => {
        this.formLoaderCounter += 1;
        if (result && result.results) {
          this.allFormConfigurations[form_name] = result.results;
          this.loadForm(form_name);
          // this.cdr.detectChanges();
        }
        if (this.formLoaderCounter % this.activePresetType.length === 0) {
          this.setActiveTabOnload();
        }
      });
    }
  }

  appendForm(formFields: any, form: FormGroup, formArrayName: string) {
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
    return formName.includes(this.activeTabName);
  }

  getActiveTab() {
    return this.activePresetType.filter(el => el.form__name === this.activeTabName)[0];
  }

  getFormValues() {
    if (this.targetingData) {
      if ("lineItemFrequencyCaps" in this.targetingData) {
        this.formValues["frequencytable"] = this.targetingData.lineItemFrequencyCaps;
      }
      if ("includedTargetingPresets" in this.targetingData) {
        var included = this.targetingData.includedTargetingPresets;
        TargetingUtlity.addIncludedPresetToFormValues(included,this.formValues);
      }
      if ("excludedTargetingPresets" in this.targetingData) {
        var excluded = this.targetingData.excludedTargetingPresets;
        TargetingUtlity.addExcludedPresetToFormValues(excluded,this.formValues);
      }
      if ("frequencyCapping" in this.targetingData) {
        this.formValues["frequencyCapping"] = this.targetingData.frequencyCapping;
      }
      if ("inventoryTargeting" in this.targetingData) {
        this.formValues["inventoryTargeting"] = this.targetingData.inventoryTargeting;
      } else {
        this.formValues["inventoryTargeting"] = {};
      }
      if ('geoTargeting' in this.targetingData) {
        this.formValues["geoTargeting"] = this.targetingData.geoTargeting;
      }
      if ('deviceCategoryTargeting' in this.targetingData) {
        this.formValues["deviceCategoryTargeting"] = this.targetingData.deviceCategoryTargeting;
      }
      if ('deviceCapabilityTargeting' in this.targetingData) {
        this.formValues["deviceCapabilityTargeting"] = this.targetingData.deviceCapabilityTargeting;
      }
      if ('mobileDeviceTargeting' in this.targetingData) {
        this.formValues["mobileDeviceTargeting"] = this.targetingData.mobileDeviceTargeting;
      }
      if ('keyValueTargeting' in this.targetingData) {
        this.formValues["keyValueTargeting"] = this.targetingData.keyValueTargeting;
      }
      if ('dayPartTargeting' in this.targetingData) {
        this.formValues["dayPartTargeting"] = this.targetingData.dayPartTargeting;
        if(this.formValues["dayPartTargeting"].timeZone) {
          this.timeZoneValue = this.formValues["dayPartTargeting"].timeZone;
        }
      }
      if ('videoPositionTargeting' in this.targetingData) {
        this.formValues["videoPositionTargeting"] = this.targetingData.videoPositionTargeting;
      }
    }
  }

  processFormData(fields, preset_code: string) {
    fields.forEach(field => {
      if (this.formValues && this.formValues[preset_code]) {
        const key = field.key;
        if (key.toString().toLowerCase().includes('exclude')) {
          field.value = this.formValues[preset_code]['excluded'];
        } else if (key.toString().toLowerCase().includes('include')) {
          field.value = this.formValues[preset_code]['included'];
        } else{
          field.value = this.formValues[preset_code][key];
        }
      }
    });
    return fields;
  }

  createKeyValue(): FormGroup {
    return this.form.get(this.formArrayName)['controls'][0];
  }

  loadToFormControllerArray(processedFields,formArrayName) {
    this.form.addControl(formArrayName, this.fb.array([]));
    if (formArrayName === 'keyValueTargeting') {
      this.keyValueForm = this.fb.group({
        keyValueTargeting: this.fb.array([this.form.get(formArrayName)['controls'][0]])
      });
      processedFields.forEach((keyValueSection, index) => {
        if (index === 0) {
            keyValueSection.forEach((element) => {
              (<FormArray>this.keyValueForm.controls['keyValueTargeting']).push(this.fieldCS.toFormGroup(element));
            });
          const array = this.keyValueForm.get('keyValueTargeting') as FormArray;
          array.removeAt(0);
        } else {
          const id = uuid.v4();
          this.keyValueForm.addControl(id, this.fb.array([this.createKeyValue()]));
          keyValueSection.forEach(element => {
            (<FormArray>this.keyValueForm.controls[id]).push(this.fieldCS.toFormGroup(element));
          });
          const array = this.keyValueForm.get(id) as FormArray;
          array.removeAt(0);
        }
      });
    } else {
      this.form.addControl(formArrayName, this.fb.array([]));
      processedFields.forEach(element => {
        (<FormArray>this.form.controls[formArrayName]).push(this.fieldCS.toFormGroup(element));
      });
      if (processedFields.length === 0) {
        (<FormArray>this.form.controls[formArrayName]).push(this.arrayGroup);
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
          if (this.formFields) {
            this.arrayGroup = this.fieldCS.toFormGroup(config.fields);
          }
          if (!this.form.controls[this.formArrayName]) {
            this.loadToFormControllerArray(TargetingUtlity.processFormArrayData(config.fields,this.formArrayName,this.formValues),this.formArrayName);
          }
        }
        else if (config) {
          this.isFormArray = false;
          if (formName.toLowerCase().includes('demo')) {
            config.field = TargetingUtlity.processDemographicsForDropdown(config.fields,this.formValues);
          } else if (formName === 'trackersAndUrl') {
            config.field = TargetingUtlity.processTrackerAndURL(config.fields,this.targetingData);
          } else {
            config.field = this.processFormData(config.fields, formName);
          }
          this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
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
      if(this.form.value[el.key] && this.form.value[el.key].length) {
        isFormValid = true;
        return isFormValid;
      }
    });
   return isFormValid;
  }

  showFormMarker(formName) {
    let isFormValid = false;
    if (this.allFormConfigurations[formName][0].isArray) {
      let length;
      if (formName === 'frequencytable' || formName === 'frequencyCapping' || formName === 'videoPositionTargeting') {
        let isFormControlValid = false;
        if(this.form && this.form.value && this.form.value[formName]) {
          this.form.value[formName].some(val => {
            // check for the first feild having valid data and return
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
      }
     return isFormValid;
    } else {
      if (formName === "content_title" || formName === "content_language" || formName === "sbu" || formName === 'geo') {
        const include = formName + "_include";
        const exclude = formName + "_exclude";
        return Boolean(this.form.value[include] ? this.form.value[include].length : false)
          || Boolean(this.form.value[exclude] ? this.form.value[exclude].length : false);
      } else if (formName.includes('demo')) {
        return Boolean(this.form.value['age'] ? this.form.value['age'].length : false)
          || Boolean(this.form.value['gender'] ? this.form.value['gender'].length : false);
      } else if (formName === 'trackersAndUrl') {
        //isFormValid = this.isFormEmpty(this.allFormConfigurations[formName][0].fields);
        return Boolean(this.form.value['subBrand'] ? this.form.value['subBrand'].length : false)
          || Boolean(this.form.value['estimatedReach'] ? this.form.value['estimatedReach'].length : false)
          || Boolean(this.form.value['landingPageURL'] ? this.form.value['landingPageURL'].length : false)
          || Boolean(this.form.value['trackerOption'] ? this.form.value['trackerOption'].length : false);
      } else {
        return this.isFormEmpty(this.allFormConfigurations[formName][0].fields);
      }
    }
  }
  
  setSuccesToast(msg) {
    this.targetingDataChange.emit(true);
    this.formLoad.emit(true);
    this.snackbarService.add({
      msg: msg,
      action: [
        {
          text: "Close",
          onClick: () => {
            this.snackbarService.clear();  
          }
        }],
      timeout: 2000
    });
  }

  onSubmit() {
    if (this.preset === 'GoalTargetingPreset') {
      let submissionData = TargetingUtlity.getSubmissionDataForGoalTargeting(this.targetingId, this.activePresetType, this.allFormConfigurations,
        this.form, this.formValues, this.keyValuesTargeting, this.dayPartTargetingValues, this.timeZoneValue)
      this.service.setGoalTargetingData(submissionData).subscribe(result => {
        if (result) {
          this.setSuccesToast('Goal Targeting Updated');
        }
      });
    } else {
      let submissionData = TargetingUtlity.getSubmissionDataForLineItemTargeting(this.form);
      this.service.patchLineItem(this.targetingData.id, submissionData).subscribe(result => {
        if (result) {
          this.targetingData = result;
          this.setSuccesToast('LineItem Targeting Updated');
        }
      });
    }
  }

  isTrackerAndUrl(formFields) {
    if(formFields) {
      let found = false;
      formFields.forEach(field => {
        if(field.key === 'trackerOption') {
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

  getTimeZone(value){
    this.timeZoneValue = value;
  }

  isFormValid(value) {
    if(value) {
      this.isInvalid = true;
    } else {
      this.isInvalid = false;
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

  resetForm() {
    this.formReloaded = false;
    if(this.preset === 'GoalTargetingPreset') {
      this.service.getGoalTargetingData(this.targetingId).subscribe(result => {
        this.targetingData = result;
        this.form = this.fieldCS.toFormGroup([]);
        this.keyValuesTargeting = '';
        this.dayPartTargetingValues = '';
        this.formValues = {};
        this.getActivePreset();
      });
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

  ngOnDestroy() {
    this.snackbarService.clear();
  }
}
