import { Component, SimpleChanges, OnChanges, Input, Output, EventEmitter } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms';
import { bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-line-item-targeting',
  templateUrl: './line-item-targeting.component.html',
  styleUrls: ['./line-item-targeting.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class LineItemTargetingComponent implements OnChanges {
  @Output() public lineItemDetailsChange = new EventEmitter<boolean>();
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
  // arrayGroup: [];
  formValues: {} = {};
  tempCount = 0;
  @Input() lineItemDetails: any;
  loaded = false;
  formLoaderCounter = 0;
  tabList;
  formReloaded = true;

  constructor(private service: ApiService,
    private fieldCS: FieldControlService,
    private fb: FormBuilder,
    private dataShare: DataShareService) {
    this.formValues = new Object();
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.lineItemDetails && changes.lineItemDetails.currentValue) {
      this.lineItemDetails = changes.lineItemDetails.currentValue;
      this.formLoaderCounter = 0;
      this.form = this.fieldCS.toFormGroup([]);
      this.getActivePreset();
    }
  }

  setActiveTabOnload() {
    setTimeout(() => {
      this.onTabSelect('frequencytable');
      this.loaded = true;
    }, 500);
  }


  getActivePreset() {
    this.getFormValues();
    this.service.getTabMenuList('LineItemTargetingPreset').subscribe(result => {
      this.activePresetType = result.sort(function (first, second) { return first.orderingNumber - second.orderingNumber; });
      const presets = this.activePresetType.map(f => f.form__name).filter(f=>f.length > 0);
      this.tabList = presets;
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

  getCount(formName) {
    if (formName === 'geo') {
      let included = 0, excluded = 0;
      if (this.form.controls.hasOwnProperty('geoincluded')) {
        included = this.form.controls['geoincluded'].value ? this.form.controls['geoincluded'].value.length : 0;
      }
      if (this.form.controls.hasOwnProperty('geoexcluded')) {
        excluded = this.form.controls['geoexcluded'].value ? this.form.controls['geoexcluded'].value.length : 0;
      }
      return "(".concat(included.toString(), ") (", excluded.toString(), ")");
    } if (formName.includes('demo')  && this.form.controls['age'] && this.form.controls['gender']) {
      const age = this.form.controls['age'].value ? this.form.controls['age'].value.length : 0;
      const gender = this.form.controls['gender'].value ? this.form.controls['gender'].value.length : 0;
      return "(" + age.toString() + ")  (" + gender.toString() + ")";
    } if (formName === 'frequencytable') {
      return "(".concat(this.form.controls['frequencytable'] ? this.form.controls['frequencytable'].value.length : 0, ")");
    } if(formName === 'content_title' && this.form.controls.hasOwnProperty('content_title_include') && this.form.controls.hasOwnProperty('content_title_exclude')) {
      let content_title_include = this.form.controls['content_title_include'].value ? this.form.controls['content_title_include'].value.length : 0;
      let content_title_exclude = this.form.controls['content_title_exclude'].value ? this.form.controls['content_title_exclude'].value.length : 0;
      return "(" + content_title_include.toString() + ")  (" + content_title_exclude.toString() + ")";
    } if(formName === 'sbu' && this.form.controls.hasOwnProperty('sbu_include') && this.form.controls.hasOwnProperty('sbu_exclude')) {
      let sbu_include = this.form.controls['sbu_include'].value ? this.form.controls['sbu_include'].value.length : 0;
      let sbu_exclude = this.form.controls['sbu_exclude'].value ? this.form.controls['sbu_exclude'].value.length : 0;
      return "(" + sbu_include.toString() + ")  (" + sbu_exclude.toString() + ")";
    } if(formName === 'language' && this.form.controls.hasOwnProperty('content_language_include') && this.form.controls.hasOwnProperty('content_language_exclude')) {
      let content_language_include = this.form.controls['content_language_include'].value ? this.form.controls['content_language_include'].value.length : 0;
      let content_language_exclude = this.form.controls['content_language_exclude'].value ? this.form.controls['content_language_exclude'].value.length : 0;
      return "(" + content_language_include.toString() + ")  (" + content_language_exclude.toString() + ")";
    } if (formName === 'trackersAndUrl' && this.form.controls.hasOwnProperty('trackerOption')) {
      let tracker_options = this.form.controls['trackerOption'].value ? this.form.controls['trackerOption'].value.length : 0;
      return "(" + tracker_options.toString() + ")";
    } else {
      return "(".concat(this.formValues[formName] ? this.formValues[formName].length : 0, ")");
    }
  }

  onSubmit() {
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
    if(data.hasOwnProperty('age') && data['age']) {
      data['age'].forEach(ele => {
        t.push(ele['id']);
      });
    }

    if(data.hasOwnProperty('geoincluded') && data['geoincluded']) {
      data['geoincluded'].forEach(ele => {
        t.push(ele['id']);
      });
    }

    if(data.hasOwnProperty('content_title_include') && data['content_title_include']) {
      data['content_title_include'].forEach(ele => {
        t.push(ele['id']);
      });
    }

    if(data.hasOwnProperty('content_language_include') && data['content_language_include']) {
      data['content_language_include'].forEach(ele => {
        t.push(ele['id']);
      });
    }
    if(data.hasOwnProperty('sbu_include') && data['sbu_include']) {
      data['sbu_include'].forEach(ele => {
        t.push(ele['id']);
      });
    }
    
    submissionData['includedTargetingPresets'] = t;
    
    // excluded
    t = [];
    if(data.hasOwnProperty('geoexcluded') && data['geoexcluded']) {
      data['geoexcluded'].forEach(ele => {
        t.push(ele['id']);
      });
    }
    if(data.hasOwnProperty('content_title_exclude') && data['content_title_exclude']) {
      data['content_title_exclude'].forEach(ele => {
        t.push(ele['id']);
      });
    }
    if(data.hasOwnProperty('content_language_exclude') && data['content_language_exclude']) {
      data['content_language_exclude'].forEach(ele => {
        t.push(ele['id']);
      });
    }
    if(data.hasOwnProperty('sbu_exclude') && data['sbu_exclude']) {
      data['sbu_exclude'].forEach(ele => {
        t.push(ele['id']);
      });
    }
    submissionData['excludedTargetingPresets'] = t;
    
    // frequency caps
    t = [];
    if(data.hasOwnProperty('frequencytable') && data['frequencytable']) {
      data['frequencytable'].forEach(ele => {
        const d = {
          'timeUnit' : ele['timeUnit']['id'],
          'impressions': ele.impressions
        };
        t.push(d)
      });
    }
    submissionData['lineItemFrequencyCaps'] = t;
    
    this.service.patchLineItem(this.lineItemDetails.id, submissionData).subscribe(result => {
      this.lineItemDetails = result;
      this.lineItemDetailsChange.emit(true);
    });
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
      this.formReloaded = true;
      this.tabList.map(tab => {
        if (tab === 'frequencytable') {
          this.formValues["frequencytable"] = results.lineItemDetails['lineItemFrequencyCaps'];
          this.dataShare.toggleTargetingReset({ 'isReset': true, 'data': this.formValues['frequencytable'], 'formName': 'frequencytable' });
        } else if (tab === 'trackersAndUrl') {
          let config = this.allFormConfigurations[this.activeTabName][0];
          let fields = this.processTrackerAndURL(config.fields, results.lineItemDetails);
          fields.forEach(field => {
            let value = field.value;
            this.form.controls[field.key].setValue(value);
          });
        } else {
          Object.keys(this.formValues).forEach(key => {
            if (key !== 'frequencytable') {
              this.formValues[key]['included'] = [];
              this.formValues[key]['excluded'] = [];
            }
          });
          var included = results.lineItemDetails['includedTargetingPresets'];
          this.addIncludedPresetToFormValues(included);
          var excluded = results.lineItemDetails['excludedTargetingPresets'];
          this.addExcludedPresetToFormValues(excluded);
          this.tabList.forEach(key => {
  
            let fields;
            if (key !== 'frequencytable') {
              const formConfig = this.allFormConfigurations[key];
              if (key !== 'demographics') {
                fields = this.processIncludedDataForDropdown(formConfig[0].fields, key);
                fields.forEach(field => {
                  let value = field.value;
                  this.form.controls[field.key].setValue(value);
                });
              } else {
                fields = this.processDemographicsForDropdown(formConfig[0].fields);
                fields.forEach(field => {
                  let value = field.value;
                  this.form.controls[field.key].setValue(value);
                });
              }
            }
          });
        }
      });
    });
  }
}
