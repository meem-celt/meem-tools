import { Component, SimpleChanges, OnChanges, Input, Output, EventEmitter } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms';
import { bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { WizardService } from '../../wizard/_service/wizard.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-line-item-targeting',
  templateUrl: './line-item-targeting.component.html',
  styleUrls: ['./line-item-targeting.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class LineItemTargetingComponent implements OnChanges {
  @Output() public lineItemDetailsChange = new EventEmitter<boolean>();
  @Output() public formLoad = new EventEmitter<boolean>();
  activePresetType: any = [];
  // formConfigurations: any;
  allFormConfigurations: any = {};
  form: FormGroup;
  formFields: any[];
  isFormArray: boolean;
  formArrayName: string;
  arrayGroup: FormGroup;
  activeTabName: string;
  formLoaded = false;
  localIndex = 2;
  rightClickSubscription: Subscription;
  rightClickState = {};

  // arrayGroup: [];
  formValues: {} = {};
  visitStateArr = [];
  tempCount = 0;
  @Input() lineItemDetails: any;
  loaded = false;
  formLoaderCounter = 0;
  formReloaded = true;
  @Input() isReset;
  @Input() isUpdate: boolean = false;
  @Input() insideWizard;
  @Input() index;

  constructor(private service: ApiService,
    private fieldCS: FieldControlService,
    private router: Router,
    private dataShare: DataShareService,
    private wizardService: WizardService,
    private fb: FormBuilder,
    private snackbarService: SnackbarService) {
    this.wizardService.getEditModesTabsVisited().subscribe(result => {
      this.visitStateArr = result;
    })

    this.rightClickSubscription = this.dataShare.getWizardRightClick().subscribe(state => {
      this.rightClickState = state;
      if (state['currentIndex'] === this.localIndex) {
        this.onSubmit(true);
      }
    })

    this.formValues = new Object();
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.lineItemDetails && changes.lineItemDetails.currentValue) {
      // If navigated from another tab, make sure local changes are taken.
      if (this.rightClickState['nextIndex'] === this.localIndex && this.visitStateArr[this.localIndex]) {
        let values = JSON.parse(localStorage.getItem('lineItem'));
        this.lineItemDetails = values;
      } else {
        this.lineItemDetails = changes.lineItemDetails.currentValue;
      }

      this.formLoaderCounter = 0;

      // If updated from line item wizard, only update targeting.
      if (changes.isUpdate && changes.isUpdate.currentValue === false) {
        this.form = this.fieldCS.toFormGroup([]);
      }

      this.getActivePreset();
    }
    if (changes.isReset && changes.isReset.currentValue) {
      if (changes.isReset.currentValue) {
        this.resetForm();
      }
    }
    if (changes.isUpdate && changes.isUpdate.currentValue) {
      if (changes.isUpdate.currentValue) {
        this.onSubmit(false);
      }
    }
  }

  setActiveTabOnload() {
    setTimeout(() => {
      this.onTabSelect('frequencytable');
      this.loaded = true;
      this.formReloaded = true;
      this.formLoad.emit(true);
    }, 1200);
  }


  getActivePreset() {
    this.getFormValues();
    this.service.getTabMenuList('LineItemTargetingPreset').subscribe(result => {
      this.activePresetType = result.sort(function (first, second) { return first.orderingNumber - second.orderingNumber; });
      const presets = this.activePresetType.map(f => f.form__name).filter(f => f.length > 0);
      let lastItem = presets.length;
      for (let i = 0; i < presets.length; i++) {
        const preset = presets[i];
        if (preset) {
          this.getFormConfiguration(preset, i == lastItem - 1 ? true : false);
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

  getActiveFormName() {
    return this.activePresetType.filter(el => el.form__name === this.activeTabName)[0];
  }

  addIncludedPresetToFormValues(included: any) {

    included.forEach(preset => {
      const preset_code = preset.type.code;
      if (!this.formValues[preset_code]) {
        this.formValues[preset_code] = new Object();
      }
      if (!this.formValues[preset_code]['included']) {
        Object.assign(this.formValues[preset_code], { "included": [] });
      }
      this.formValues[preset_code]["included"].push({ "id": preset.id, "name": preset.name })
    });
  }


  addExcludedPresetToFormValues(excluded: any) {
    excluded.forEach(preset => {
      const preset_code = preset.type.code;
      if (!this.formValues[preset_code]) {
        this.formValues[preset_code] = new Object();
      }
      if (!this.formValues[preset_code]['excluded']) {
        Object.assign(this.formValues[preset_code], { "excluded": [] });
      }
      this.formValues[preset_code]["excluded"].push({ "id": preset.id, "name": preset.name })
    });
  }


  getFormValues() {
    if (this.lineItemDetails) {
      if ("lineItemFrequencyCaps" in this.lineItemDetails) {
        this.formValues["frequencytable"] = this.lineItemDetails.lineItemFrequencyCaps;
      }
      if ("includedTargetingPresets" in this.lineItemDetails) {
        var included = this.lineItemDetails.includedTargetingPresets;
        this.addIncludedPresetToFormValues(included);
      }
      if ("excludedTargetingPresets" in this.lineItemDetails) {
        var excluded = this.lineItemDetails.excludedTargetingPresets;
        this.addExcludedPresetToFormValues(excluded);
      }
    }
  }


  processFrequencyData(fields) {
    let processedFields = [];
    let values = this.formValues[this.formArrayName];
    if (this.formArrayName == "frequencytable" && values) {
      for (let i = 0; i < Object.keys(values).length; i++) {
        const val = values[i];
        const tempArr = [];
        for (let j = 0; j < fields.length; j++) {
          const field = fields[j];
          if (field.key in val) {
            let a = Object.assign({}, field);
            a.value = val[field.key];
            tempArr.push(a);
          }
        }
        processedFields.push(tempArr);
      }
    }
    return processedFields;

  }

  processIncludedDataForDropdown(fields, preset_code: string) {
    fields.forEach(field => {
      if (this.formValues && this.formValues[preset_code]) {
        const key = field.key;
        if (key.toString().toLowerCase().includes('exclude')) {
          field.value = this.formValues[preset_code]['excluded'];
        } else if (key.toString().toLowerCase().includes('include')) {
          field.value = this.formValues[preset_code]['included'];
        }
      }
    });
    return fields;
  }

  processDemographicsForDropdown(fields) {
    fields.forEach(field => {
      const key = field.key;
      if (this.formValues && this.formValues[key]) {
        field.value = this.formValues[key]['included'];
      }
    });
    return fields;
  }

  processTrackerAndURL(fields,lineItemDetails) {
    fields.forEach(field => {
      const key = field.key;
      if (field.key === "subBrand" || field.key === "estimatedReach" || field.key === "landingPageURL") {
        if (field.metaData && field.metaData.key === field.key) {
          field.value = lineItemDetails[field.metaData.name] ? lineItemDetails[field.metaData.name] : '';
        }
      }
      if (field.key === 'trackerOption') {
        if (field.metaData && field.metaData.trackerOptions) {
          let value = [];
          field.metaData.trackerOptions.map(el => {
            if (lineItemDetails[el.key]) {
              let options = { 'name': el.name, 'key': el.key, 'value': lineItemDetails[key] };
              value.push(options);
            }
          });
          field.value = value;
        }
      }
    });
    return fields;
  }

  loadToFormControllerArray(processedFields) {
    this.form.addControl(this.formArrayName, this.fb.array([]));
    processedFields.forEach(element => {
      (<FormArray>this.form.controls[this.formArrayName]).push(this.fieldCS.toFormGroup(element));
    });
    // if (processedFields.length === 0) {
    //   (<FormArray>this.form.controls[this.formArrayName]).push(this.arrayGroup);
    // }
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
            this.loadToFormControllerArray(this.processFrequencyData(config.fields));
          }
        }
        else if (config) {
          this.isFormArray = false;
          if (formName.toLowerCase().includes('demo')) {
            config.field = this.processDemographicsForDropdown(config.fields);
          } else if (formName === 'trackersAndUrl') {
            config.field = this.processTrackerAndURL(config.fields,this.lineItemDetails);
          } else {
            config.field = this.processIncludedDataForDropdown(config.fields, formName);
          }
          this.formFields = this.fieldCS.toFormFieldObjects(config.fields);
          this.form = this.fieldCS.toExistingGroup(this.form, this.formFields);
        }
      };
    }
  }

  onTabSelect(form_name) {
    if (form_name) {
      this.formFields = null;
      this.activeTabName = form_name;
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
      if (this.form.value[el.key] && this.form.value[el.key].length) {
        isFormValid = true;
        return isFormValid;
      }
    });
    return isFormValid;
  }

  showFormMarker(formName) {
    let isFormValid = false;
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
    } else if (formName === 'frequencytable') {
      let isFormControlValid = false;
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
    return isFormValid;
  }

  onSubmit(forWizard) {
    if (forWizard) {
      let data = {};
      let localStorageData = {};
      Object.assign(data, this.form.value);

      // included
      let t = [];
      if (data.hasOwnProperty('gender') && data['gender']) {
        data['gender'].forEach(ele => {
          let type = { 'code': 'gender' };
          t.push({ ...ele, isActive: true, ordering_field: 1, show_in_ui: true, type: type });
        });
      }
      if (data.hasOwnProperty('age') && data['age']) {
        data['age'].forEach(ele => {
          let type = { 'code': 'age' };
          t.push({ ...ele, isActive: true, ordering_field: 1, show_in_ui: true, type: type });
        });
      }

      if (data.hasOwnProperty('geo_include') && data['geo_include']) {
        data['geo_include'].forEach(ele => {
          let type = { 'code': 'geo_include' };
          t.push({ ...ele, isActive: true, ordering_field: 1, show_in_ui: true, type: type });
        });
      }

      if (data.hasOwnProperty('content_title_include') && data['content_title_include']) {
        data['content_title_include'].forEach(ele => {
          let type = { 'code': 'content_title_include' }
          t.push({ ...ele, isActive: true, ordering_field: 1, show_in_ui: true, type: type });
        });
      }

      if (data.hasOwnProperty('content_language_include') && data['content_language_include']) {
        data['content_language_include'].forEach(ele => {
          let type = { 'code': 'content_language_include' }
          t.push({ ...ele, isActive: true, ordering_field: 1, show_in_ui: true, type: type });
        });
      }
      if (data.hasOwnProperty('sbu_include') && data['sbu_include']) {
        data['sbu_include'].forEach(ele => {
          let type = { 'code': 'sbu_include' }
          t.push({ ...ele, isActive: true, ordering_field: 1, show_in_ui: true, type: type });
        });
      }

      localStorageData['includedTargetingPresets'] = t;

      // excluded
      t = [];
      if (data.hasOwnProperty('geo_exclude') && data['geo_exclude']) {
        data['geo_exclude'].forEach(ele => {
          let type = { 'code': 'geo_exclude' }
          t.push({ ...ele, isActive: true, ordering_field: 1, show_in_ui: true, type: type });
        });
      }
      if (data.hasOwnProperty('content_title_exclude') && data['content_title_exclude']) {
        data['content_title_exclude'].forEach(ele => {
          let type = { 'code': 'content_title_exclude' }
          t.push({ ...ele, isActive: true, ordering_field: 1, show_in_ui: true, type: type });
        });
      }
      if (data.hasOwnProperty('content_language_exclude') && data['content_language_exclude']) {
        data['content_language_exclude'].forEach(ele => {
          let type = { 'code': 'content_language_exclude' }
          t.push({ ...ele, isActive: true, ordering_field: 1, show_in_ui: true, type: type });
        });
      }
      if (data.hasOwnProperty('sbu_exclude') && data['sbu_exclude']) {
        data['sbu_exclude'].forEach(ele => {
          let type = { 'code': 'sbu_exclude' }
          t.push({ ...ele, isActive: true, ordering_field: 1, show_in_ui: true, type: type });
        });
      }
      localStorageData['excludedTargetingPresets'] = t;

      // frequency caps
      t = [];
      if (data.hasOwnProperty('frequencytable') && data['frequencytable']) {
        data['frequencytable'].forEach(ele => {
          const d = {
            'timeUnit': ele['timeUnit']['id'],
            'impressions': ele.impressions
          };
          t.push(d)
        });
      }
      localStorageData['lineItemFrequencyCaps'] = t;

      // Set visited state 
      this.visitStateArr[this.localIndex] = true;
      this.wizardService.setEditModesTabVisited(this.visitStateArr);

      // Get the initial object, append new values, and set it back to local storage.
      let currentVal = JSON.parse(localStorage.getItem('lineItem'));

      let newVal = { ...currentVal, ...localStorageData }

      localStorage.setItem('lineItem', JSON.stringify(newVal));
    } else {
      let submissionData = {};
      let data = {};

      Object.assign(data, this.form.value);

      // included
      let t = [];
      if (data.hasOwnProperty('gender') && data['gender']) {
        data['gender'].forEach(ele => {
          t.push(ele['id']);
        });
      }
      if (data.hasOwnProperty('age') && data['age']) {
        data['age'].forEach(ele => {
          t.push(ele['id']);
        });
      }

      if (data.hasOwnProperty('geo_include') && data['geo_include']) {
        data['geo_include'].forEach(ele => {
          t.push(ele['id']);
        });
      }

      if (data.hasOwnProperty('content_title_include') && data['content_title_include']) {
        data['content_title_include'].forEach(ele => {
          t.push(ele['id']);
        });
      }

      if (data.hasOwnProperty('content_language_include') && data['content_language_include']) {
        data['content_language_include'].forEach(ele => {
          t.push(ele['id']);
        });
      }
      if (data.hasOwnProperty('sbu_include') && data['sbu_include']) {
        data['sbu_include'].forEach(ele => {
          t.push(ele['id']);
        });
      }

      submissionData['includedTargetingPresets'] = t;

      // excluded
      t = [];
      if (data.hasOwnProperty('geo_exclude') && data['geo_exclude']) {
        data['geo_exclude'].forEach(ele => {
          t.push(ele['id']);
        });
      }
      if (data.hasOwnProperty('content_title_exclude') && data['content_title_exclude']) {
        data['content_title_exclude'].forEach(ele => {
          t.push(ele['id']);
        });
      }
      if (data.hasOwnProperty('content_language_exclude') && data['content_language_exclude']) {
        data['content_language_exclude'].forEach(ele => {
          t.push(ele['id']);
        });
      }
      if (data.hasOwnProperty('sbu_exclude') && data['sbu_exclude']) {
        data['sbu_exclude'].forEach(ele => {
          t.push(ele['id']);
        });
      }
      submissionData['excludedTargetingPresets'] = t;

      // frequency caps
      t = [];
      if (data.hasOwnProperty('frequencytable') && data['frequencytable']) {
        data['frequencytable'].forEach(ele => {
          const d = {
            'timeUnit': ele['timeUnit']['id'],
            'impressions': ele.impressions
          };
          t.push(d)
        });
      }
      submissionData['lineItemFrequencyCaps'] = t;

      this.service.patchLineItem(this.lineItemDetails.id, submissionData).subscribe(result => {
        this.lineItemDetails = result;
        this.lineItemDetailsChange.emit(true);
        this.snackbarService.add({
          msg: 'Line Item targeting has been updated.',
          action: [
            {
              text: "Close",
              onClick: () => {
                this.snackbarService.clear();
              }
            }],
          timeout: 2000
        });

        //Refresh the page.
        if (this.insideWizard) {
          this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
            this.router.navigate(['core/lineItemDetail', this.lineItemDetails['lineItem']['id']]);
            this.dataShare.toggleWizardState({ 'open': false, 'id': null, 'item': '', 'createAnother': false, 'customDisplayData': false });
            this.wizardService.setClearDisplayData(true);
          });
        }
      });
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
    this.service.getTargetingTabLineItemDetails(this.lineItemDetails.lineItem.id).subscribe(results => {
      if (results && results.lineItemDetails) {
        this.lineItemDetails = results.lineItemDetails;
        this.form = this.fieldCS.toFormGroup([]);
        this.formValues = {};
        this.getActivePreset();
      }
    });
  }

  ngOnDestroy() {
    this.rightClickSubscription.unsubscribe();
  }
}
