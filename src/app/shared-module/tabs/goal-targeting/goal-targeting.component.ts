import { Component, SimpleChanges, OnChanges, AfterViewInit, Input, Output, EventEmitter } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms';
import { __core_private_testing_placeholder__ } from '@angular/core/testing';
import { esLocale } from 'ngx-bootstrap/chronos/i18n/es';
import { combineAll } from 'rxjs/operators';
import { CONNREFUSED } from 'dns';
@Component({
  selector: 'app-goal-targeting',
  templateUrl: './goal-targeting.component.html',
  styleUrls: ['./goal-targeting.component.scss']
})
export class GoalTargetingComponent {
  @Output() public goalDetailsChange = new EventEmitter<boolean>();
  @Input() goalDetails: any;
  activePresetType: any;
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
  constructor(private service: ApiService,
    private fieldCS: FieldControlService,
    private fb: FormBuilder) {
    this.form = this.fieldCS.toFormGroup([]);
    this.formValues = new Object();
  }


  ngOnChanges(changes: SimpleChanges) {
    if (this.goalDetails && !this.formLoaded) {
      this.goalDetails = {
        "inventoryTargeting": {
          "allowedAdUnits": [
            {
              "id": 2,
              "name": "IN_NickIndia_web_static_banner"
            }
          ],
          "deniedAdUnits": [
            {
              "id": 4,
              "name": "IN_Sonicgang_web_static_banner"
            }
          ],
          "allowedPlacements": [
            {
              "id": 1,
              "name": "Video"
            }
          ]
        },
        "geoTargeting": {
          "allowedLocations": [
            {
              "id": 1,
              "name": "Bangalore"
            },
            {
              "id": 4,
              "name": "Ahmedabad"
            }
          ],
          "deniedLocations": [
            {
              "id": 2,
              "name": "Tamil Nadu"
            },
            {
              "id": 3,
              "name": "Delhi"
            }
          ]
        },
        "frequencyCapping": [
          {
            "impressions": 5,
            "time": 1,
            "timeUnit": "Lifetime"
          }
        ],
        "dayPartTargeting": {
          "timeZone": "USER",
          "dayParts": [
            {
              "days": "SUNDAY,TUESDAY",
              "startTime": "00:00",
              "endTime": "00:30"
            },
            {
              "days": "WEDNESDAY",
              "startTime": "00:00",
              "endTime": "00:30"
            },
            {
              "days": "THURSDAY",
              "startTime": "00:00",
              "endTime": "00:30"
            }
          ]
        },
        "keyValueTargeting": [
          [
            {
              "key": {
                "id": 3,
                "name": "First Key"
              },
              "values": [
                {
                  "id": 3,
                  "name": "First Value"
                }
              ],
              "operator": "IS"
            },
            {
              "key": {
                "id": 4,
                "name": "Second Key"
              },
              "values": [
                {
                  "id": 5,
                  "name": "Third Value"
                }
              ],
              "operator": "IS"
            }
          ]
        ],
        "videoPositionTargeting": {
          "targetedPositions": [
            {
              "positionType": 1,
              "positionName": "PRE ROLL",
              "midrollIndex": 0
            }
          ]
        },
        "deviceCategoryTargeting": {
          "includedDeviceCategories": [
            {
              "id": 30002,
              "name": "Tablet"
            }
          ],
          "excludedDeviceCategories": [
            {
              "id": 30001,
              "name": "Smartphone"
            }
          ]
        },
        "deviceCapabilityTargeting": {
          "includedDeviceCapabilities": [
            {
              "id": 5000,
              "name": "Phone calls"
            }
          ],
          "excludedDeviceCapabilities": [
            {
              "id": 5001,
              "name": "MRAID v1"
            }
          ],
        },
        "mobileDeviceTargeting": {
          "includedMobileDevices": [
            {
              "id": 1,
              "name": "IPHONE"
            }
          ],
          "excludedMobileDevices": [
            {
              "id": 2,
              "name": "IPHONE SE2"
            }
          ]
        }
      }
      this.getActivePreset();
      this.formLoaded = true;
    }
  }


  getActivePreset() {
    this.service.getGoalItemActivePresetType().subscribe(result => {
      this.activePresetType = result;
      this.getFormValues();
      const presets = this.activePresetType.map(f => f.form__name).filter(f => f.length > 0)
      let lastItem = presets.length;
      for (let i = 0; i < presets.length; i++) {
        const preset = presets[i];
        if (preset) {
          this.getFormConfiguration(preset, !--lastItem ? true : false);
        }
      }
    });
  }

  getFormConfiguration(form_name, isLastForm) {
    if (form_name && form_name != '') {
      this.service.getFormGroupConfiguration(form_name).subscribe(result => {
        if (result && result.results) {
          this.allFormConfigurations[form_name] = result.results;
          this.loadForm(form_name);
        }
        if (isLastForm) {
          this.onTabSelect('frequencytable');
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
    if (this.goalDetails) {
      if ("frequencyCapping" in this.goalDetails) {
        this.formValues["frequencyCapping"] = this.goalDetails.frequencyCapping;
      }
      if ("inventoryTargeting" in this.goalDetails) {
        this.formValues["inventoryTargeting"] = this.goalDetails.inventoryTargeting;
      }
      if ('geoTargeting' in this.goalDetails) {
        this.formValues["geoTargeting"] = this.goalDetails.geoTargeting;
      }
      if ('deviceCategoryTargeting' in this.goalDetails) {
        this.formValues["deviceCategoryTargeting"] = this.goalDetails.deviceCategoryTargeting;
      }
      if ('deviceCapabilityTargeting' in this.goalDetails) {
        this.formValues["deviceCapabilityTargeting"] = this.goalDetails.deviceCapabilityTargeting;
      }
      if ('mobileDeviceTargeting' in this.goalDetails) {
        this.formValues["mobileDeviceTargeting"] = this.goalDetails.mobileDeviceTargeting;
      }
      if ('keyValueTargeting' in this.goalDetails) {
        this.formValues["keyValueTargeting"] = this.goalDetails.keyValueTargeting;
      }
      if ('dayPartTargeting' in this.goalDetails) {
        this.formValues["dayPartTargeting"] = this.goalDetails.dayPartTargeting;
      }
      if ('videoPositionTargeting' in this.goalDetails) {
        this.formValues["videoPositionTargeting"] = this.goalDetails.videoPositionTargeting;
      }
    }
  }


  processFrequencyData(fields) {
    let processedFields = [];
    let values = this.formValues[this.formArrayName];
    if (this.formArrayName == "frequencyCapping" && values) {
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
    } else if (this.formArrayName == "keyValueTargeting" && values) {
      if (values[0]) {
        values[0].forEach(element => {
          let tempArr = [];
          for (let j = 0; j < fields.length; j++) {
            const field = fields[j];
            if (field.key in element) {
              let a = Object.assign({}, field);
              a.value = element[field.key];
              tempArr.push(a);
            }
          }
          processedFields.push(tempArr);
        });
      }
    } else if (this.formArrayName === 'dayPartTargeting' && values) {
      if (values.dayParts && values) {
        values.dayParts.forEach(element => {
          let tempArr = [];
          for (let j = 0; j < fields.length; j++) {
            const field = fields[j];
            if (field.key in element) {
              let a = Object.assign({}, field);
              a.value = element[field.key];
              tempArr.push(a);
            }
          }
          processedFields.push(tempArr);
        });
      }
      if (values.timeZone) {
        for (let j = 0; j < fields.length; j++) {
          const field = fields[j];
          if (field.key === 'timeZone') {
            let a = Object.assign({}, field);
            a.value = values.timeZone;
            processedFields.push([a]);
          }
        }
      }
    } else if (this.formArrayName === 'videoPositionTargeting' && values) {
      if (values.targetedPositions && values) {
        values.targetedPositions.forEach(element => {
          let tempArr = [];
          for (let j = 0; j < fields.length; j++) {
            const field = fields[j];
            if (field.key in element) {
              let a = Object.assign({}, field);
              a.value = element[field.key];
              a.value = a.value.toString();
              tempArr.push(a);
            }
          }
          processedFields.push(tempArr);
        });
      }
    }
    return processedFields;

  }

  processIncludedDataForDropdown(fields, preset_code: string) {
    fields.forEach(field => {
      if (this.formValues && this.formValues[preset_code]) {
        const key = field.key;
        field.value = this.formValues[preset_code][key];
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


  loadToFormControllerArray(processedFields) {
    this.form.addControl(this.formArrayName, this.fb.array([]));
    processedFields.forEach(element => {
      (<FormArray>this.form.controls[this.formArrayName]).push(this.fieldCS.toFormGroup(element));
    });
    if (processedFields.length === 0) {
      (<FormArray>this.form.controls[this.formArrayName]).push(this.arrayGroup);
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
            this.loadToFormControllerArray(this.processFrequencyData(config.fields));
          }
        }
        else if (config) {
          this.isFormArray = false;
          if (formName.toLowerCase().includes('demo')) {
            config.field = this.processDemographicsForDropdown(config.fields);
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
    return this.form.controls[formName];
  }

  getCount(formName) {
    if (formName === 'goal Frequency table - Frequency Cap Form') {
      return "(".concat(this.form.controls['frequencyCapping'] ? this.form.controls['frequencyCapping'].value.length : 0, ")");
    } else {
      if (Object.keys(this.formValues).includes(formName)) {
        let finalCountStr;
        for (let key in this.formValues[formName]) {
          let value = this.formValues[formName][key] ? this.formValues[formName][key].length : 0;
          if (!finalCountStr) {
            finalCountStr = "(" + value.toString() + ")";
          } else {
            finalCountStr = finalCountStr.concat("(" + value.toString() + ")");
          }
        }
        return finalCountStr;
      }
    }
  }

  onSubmit() {
    let submissionData = {};
    let data = {};
    Object.assign(data, this.form.value);

    // included
    let t = [];

    if (data.hasOwnProperty('gender') && data['gender'] !== '') {
      data['gender'].forEach(ele => {
        t.push(ele['id']);
      });  // this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(params)).subscribe((result) => {
      //   this.options = result.results;
      // });
    }
    if (data.hasOwnProperty('age') && data['age'] !== '') {
      data['age'].forEach(ele => {
        t.push(ele['id']);
      });
    }

    if (data.hasOwnProperty('geoincluded') && data['geoincluded'] !== '') {
      data['geoincluded'].forEach(ele => {
        t.push(ele['id']);
      });
    }

    if (data.hasOwnProperty('content_title_include') && data['content_title_include'] !== '') {
      data['content_title_include'].forEach(ele => {
        t.push(ele['id']);  // this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(params)).subscribe((result) => {
        //   this.options = result.results;
        // });
      });
    }

    submissionData['includedTargetingPresets'] = t;

    // excluded
    t = [];
    if (data.hasOwnProperty('geoexcluded') && data['geoexcluded'] !== '') {
      data['geoexcluded'].forEach(ele => {
        t.push(ele['id']);
      });
    }
    if (data.hasOwnProperty('content_title_exclude') && data['content_title_exclude'] !== '') {
      data['content_title_exclude'].forEach(ele => {
        t.push(ele['id']);
      });
    }
    submissionData['excludedTargetingPresets'] = t;

    // frequency caps
    t = [];
    if (data.hasOwnProperty('frequencytable') && data['frequencytable'] !== '') {
      data['frequencytable'].forEach(ele => {
        const d = {
          'timeUnit': ele['timeUnit']['id'],
          'impressions': ele.impressions
        };
        t.push(d)
      });
    }
    submissionData['lineItemFrequencyCaps'] = t;

    this.service.patchLineItem(this.goalDetails.id, submissionData).subscribe(result => {
      this.goalDetails = result;
      this.goalDetailsChange.emit(true);
    });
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
}
