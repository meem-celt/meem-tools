import { Component, SimpleChanges, Input, Output, EventEmitter } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import * as uuid from 'uuid';

@Component({
  selector: 'app-goal-targeting',
  templateUrl: './goal-targeting.component.html',
  styleUrls: ['./goal-targeting.component.scss']
})
export class GoalTargetingComponent {
  @Output() public goalDetailsChange = new EventEmitter<boolean>();
  @Input() goalDetails: any;
  activePresetType: any;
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
  tabName;
  goalId;
  sectionArr = [];
  public keyValue: FormArray;
  public keyValueForm: FormGroup;
  keyValuesTargeting;
  dayPartTargetingValues;
  constructor(private service: ApiService,
    private fieldCS: FieldControlService,
    private fb: FormBuilder,
    private route: ActivatedRoute) {
    this.form = this.fieldCS.toFormGroup([]);
    this.formValues = new Object();
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.goalId = params['id'];
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (this.goalDetails && !this.formLoaded) {
   //this.goalDetails = [];
      this.getActivePreset();
      this.formLoaded = true;
    }
    // if (this.goalDetails && !this.formLoaded) {
    //   this.goalDetails = {
    //     "inventoryTargeting": {
    //       "allowedAdUnits": [
    //         {
    //           "id": 2,
    //           "name": "IN_NickIndia_web_static_banner"
    //         }
    //       ],
    //       "deniedAdUnits": [
    //         {
    //           "id": 4,
    //           "name": "IN_Sonicgang_web_static_banner"
    //         }
    //       ],
    //       "allowedPlacements": [
    //         {
    //           "id": 1,
    //           "name": "Video"
    //         }
    //       ]
    //     },
    //     "geoTargeting": {
    //       "allowedLocations": [
    //         {
    //           "id": 1,
    //           "name": "Bangalore"
    //         },
    //         {
    //           "id": 4,
    //           "name": "Ahmedabad"
    //         }
    //       ],
    //       "deniedLocations": [
    //         {
    //           "id": 2,
    //           "name": "Tamil Nadu"
    //         },
    //         {
    //           "id": 3,
    //           "name": "Delhi"
    //         }
    //       ]
    //     },
    //     "frequencyCapping": [
    //       {
    //         "impressions": 5,
    //         "time": 1,
    //         "timeUnit": "Lifetime"
    //       }
    //     ],
    //     "dayPartTargeting": {
    //       "timeZone": "USER",
    //       "dayParts": [
    //         {
    //           "days": "SUNDAY,TUESDAY",
    //           "startTime": "00:00",
    //           "endTime": "00:30"
    //         },
    //         {
    //           "days": "WEDNESDAY",
    //           "startTime": "00:00",
    //           "endTime": "00:30"
    //         },
    //         {
    //           "days": "THURSDAY",
    //           "startTime": "00:00",
    //           "endTime": "00:30"
    //         }
    //       ]
    //     },
    //     "keyValueTargeting": [
    //       [
    //         {
    //           "key": {
    //             "id": 3,
    //             "name": "First key"
    //           },
    //           "values": [
    //             {
    //               "id": 3,
    //               "name": "First Value"
    //             }
    //           ],
    //           "operator": "IS"
    //         },
    //         {
    //           "key": {
    //             "id": 3,
    //             "name": "First key"
    //           },
    //           "values": [
    //             {
    //               "id": 3,
    //               "name": "First Value"
    //             }
    //           ],
    //           "operator": "IS"
    //         },
    //       ],
    //       [
    //         {
    //           "key": {
    //             "id": 3,
    //             "name": "First key"
    //           },
    //           "values": [
    //             {
    //               "id": 3,
    //               "name": "First Value"
    //             }
    //           ],
    //           "operator": "IS"
    //         }
    //       ]
    //     ],
    //     "videoPositionTargeting": {
    //       "targetedPositions": [
    //         {
    //             "positionType": {
    //                 "id": 1,
    //                 "name": "MIDROLL"
    //             },
    //             "midrollIndex": 0,
    //             "podPositions": [
    //                 7,
    //                 8
    //             ]
    //         }
    //     ],
    //     "excludedPositions": []
    //     },
    //     "deviceCategoryTargeting": {
    //       "includedDeviceCategories": [
    //         {
    //           "id": 30002,
    //           "name": "Tablet"
    //         }
    //       ],
    //       "excludedDeviceCategories": [
    //         {
    //           "id": 30001,
    //           "name": "Smartphone"
    //         }
    //       ]
    //     },
    //     "deviceCapabilityTargeting": {
    //       "includedDeviceCapabilities": [
    //         {
    //           "id": 5000,
    //           "name": "Phone calls"
    //         }
    //       ],
    //       "excludedDeviceCapabilities": [
    //         {
    //           "id": 5001,
    //           "name": "MRAID v1"
    //         }
    //       ],
    //     },
    //     "mobileDeviceTargeting": {
    //       "includedMobileDevices": [
    //         {
    //           "id": 1,
    //           "name": "IPHONE"
    //         }
    //       ],
    //       "excludedMobileDevices": [
    //         {
    //           "id": 2,
    //           "name": "IPHONE SE2"
    //         }
    //       ]
    //     }
    //   }
    //   this.getActivePreset();
    //   this.formLoaded = true;
    // }
  }


  getActivePreset() {
    this.service.getGoalItemActivePresetType().subscribe(result => {
      this.activePresetType = result;
      this.getFormValues();
      const presets = this.activePresetType.map(f => f.form__name).filter(f => f.length > 0);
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

  getFormValues() {
    if (this.goalDetails) {
      if ("frequencyCapping" in this.goalDetails) {
        this.formValues["frequencyCapping"] = this.goalDetails.frequencyCapping;
      }
      if ("inventoryTargeting" in this.goalDetails) {
        this.formValues["inventoryTargeting"] = this.goalDetails.inventoryTargeting;
      } else {
        this.formValues["inventoryTargeting"] = {};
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
      values.forEach(val => {
        let section = [];
        val.forEach(element => {
          let tempArr = [];
          for (let j = 0; j < fields.length; j++) {
            const field = fields[j];
            if (field.key in element) {
              let a = Object.assign({}, field);
              a.value = element[field.key];
              tempArr.push(a);
            }
          }
          section.push(tempArr);
        });
        processedFields.push(section);
      });
      // if (values[0]) {
      //   values[0].forEach(element => {
      //     let tempArr = [];
      //     for (let j = 0; j < fields.length; j++) {
      //       const field = fields[j];
      //       if (field.key in element) {
      //         let a = Object.assign({}, field);
      //         a.value = element[field.key];
      //         tempArr.push(a);
      //       }
      //     }
      //     processedFields.push(tempArr);
      //   });
      // }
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
              if (field.key === 'podPositions') {
                a.value = [];
                element[field.key].map(el => {
                  a.value.push({ 'id': el });
                });
              } else {
                a.value = element[field.key];
                if(field.key === 'midrollIndex') {
                  a.value = a.value.toString();
                }
              }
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

  createKeyValue():FormGroup {
    return this.form.get(this.formArrayName)['controls'][0];
  }

  loadToFormControllerArray(processedFields) {
    this.form.addControl(this.formArrayName, this.fb.array([]));
    if (this.formArrayName !== 'keyValueTargeting') {
      this.form.addControl(this.formArrayName, this.fb.array([]));
    processedFields.forEach(element => {
      (<FormArray>this.form.controls[this.formArrayName]).push(this.fieldCS.toFormGroup(element));
    });
    if (processedFields.length === 0) {
      (<FormArray>this.form.controls[this.formArrayName]).push(this.arrayGroup);
    }
    } else {
      this.keyValueForm = this.fb.group({
        keyValueTargeting: this.fb.array([this.form.get(this.formArrayName)['controls'][0]])
      });
      processedFields.forEach((keyValueSection, index) => {
        if (index === 0) {
          processedFields.forEach(keyValueSection => {
            keyValueSection.forEach(element => {
              (<FormArray>this.keyValueForm.controls['keyValueTargeting']).push(this.fieldCS.toFormGroup(element));
            });
            const array = this.keyValueForm.get('keyValueTargeting') as FormArray;
            array.removeAt(0);
          });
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
          config.field = this.processIncludedDataForDropdown(config.fields, formName);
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
    return this.form.controls[formName];
  }

  getCount(formName) {
    if (this.allFormConfigurations[formName] && this.allFormConfigurations[formName][0].form.name === formName) {
      if (this.allFormConfigurations[formName][0].isArray) {
         let length;
        if(formName === 'keyValueTargeting') {
          length = this.keyValuesTargeting ? this.keyValuesTargeting.length : 0;
                  // if(formName === 'keyValueTargeting') {
        //   //length = this.keyValuesTargeting ? this.keyValuesTargeting.length : 0;
        //   if(this.keyValuesTargeting) {
        //     this.keyValuesTargeting.forEach(element => {
        //       element.data.forEach(data => {
        //         if (data.value.values === '') {
        //          length = 0;
        //         }
        //       });
        //     });
        //   }
        } else if(formName === 'dayPartTargeting') {
           length = this.dayPartTargetingValues ? this.dayPartTargetingValues.daysTime.length : 0;
        } else {
          length = this.form.controls[this.allFormConfigurations[formName][0].form.name] ? this.form.controls[this.allFormConfigurations[formName][0].form.name].value.length : 0;
          if(length > 0 ){
            const value = this.form.controls[this.allFormConfigurations[formName][0].form.name].value[0];
            if(Object.values(value).includes('')) {
              length = 0;
            }
          }
        }
        return "(".concat(length, ")");
      } else {
        let length = '';
        this.allFormConfigurations[formName][0].fields.forEach(el => {
          let key = el.key;
          let val = this.form.value[key] ? this.form.value[key].length : 0;
          length = length.concat("(" + val, ")");
        });
        return length;
      }
    }
  }

  onSubmit() {
    let submissionData = {};
    submissionData['campaign_ad_target_id'] = this.goalId;
    submissionData['targetingJSON'] = {};

    this.activePresetType.forEach(preset => {
      if (this.allFormConfigurations[preset.form__name] && this.allFormConfigurations[preset.form__name][0].form.name === preset.form__name) {
        if (!this.allFormConfigurations[preset.form__name][0].isArray) {
          submissionData['targetingJSON'][preset.form__name] = {};
          this.allFormConfigurations[preset.form__name][0].fields.forEach(form => {
            const key = form.key;
            let values = [];
            if (this.form.value[key]) {
              this.form.value[key].filter(val => {
                if (val.hasOwnProperty('id')) {
                  values.push(val['id']);
                }
              });
            }
            submissionData['targetingJSON'][preset.form__name][key] = values;
          });
        } else {
          submissionData['targetingJSON'][preset.form__name] = {};
          if(preset.form__name === 'keyValueTargeting') {
            let keyValueArr = [];
            this.keyValuesTargeting.forEach(element => {
              let sectionKeyValue = []
              element.data.forEach(data => {
                let keyValPair = { 'key': '', 'operator': '', 'values': [] };
                keyValPair.key = data.value.key.id;
                keyValPair.operator = data.value.operator;
                if (data.value.values != '') {
                  data.value.values.filter(el => {
                    keyValPair['values'].push(el.id);
                  });
                }
                if (!Object.values(keyValPair).includes(undefined)) {
                  sectionKeyValue.push(keyValPair);
                }
              });
              if (sectionKeyValue.length > 0) {
                keyValueArr.push(sectionKeyValue);
              }
            });
            submissionData['targetingJSON'][preset.form__name] = keyValueArr;
            console.log(keyValueArr)
          } 
          else if(preset.form__name === 'videoPositionTargeting') {
            let targetedPositions = [];
            const formValues = this.form.controls[this.allFormConfigurations[preset.form__name][0].form.name] ? this.form.controls[this.allFormConfigurations[preset.form__name][0].form.name].value : '';
            formValues.forEach(value => {
              let videoPosition = { 'positionType': '', 'podPositions': [] };
              if (!Object.values(value).includes('')) {
                videoPosition['midrollIndex'] = parseInt(value.midrollIndex);
                videoPosition.positionType = value.positionType.id;
                value.podPositions.filter(el => {
                videoPosition['podPositions'].push(el.id);
                });
                targetedPositions.push(videoPosition);
              }
            });
            submissionData['targetingJSON'][preset.form__name]['targetedPositions'] = targetedPositions;
          } else if (preset.form__name === 'dayPartTargeting'){
              let dayPartValue = {'timeZone': '', 'dayParts' : []};
              dayPartValue.timeZone = this.dayPartTargetingValues.timeZone;
              this.dayPartTargetingValues.daysTime.forEach(value => {
                let dayTime = {'startTime' : '', 'endTime': '', 'days': ''};
                value.forEach(val => {
                  if(Object.keys(dayTime).includes(val.key)) {
                    dayTime[val.key] = val.value;
                  }               
                });
                dayPartValue.dayParts.push(dayTime);
              });
              submissionData['targetingJSON'][preset.form__name] = dayPartValue;
          } else {
            const formValues = this.form.controls[this.allFormConfigurations[preset.form__name][0].form.name] ? this.form.controls[this.allFormConfigurations[preset.form__name][0].form.name].value : '';
            let valueArr = [];
            formValues.forEach(value => {
              if (!Object.values(value).includes('')) {
                valueArr.push(value);
              }
            });
            submissionData['targetingJSON'][preset.form__name] = valueArr;
          }
        }
      }
    });
    console.log(JSON.stringify(submissionData['targetingJSON']))
    this.service.setGoalTargetingData(submissionData).subscribe(result => {
      console.log(result);
     // this.goalDetailsChange.emit(true);
    });
  }

  getkeyValuesTargeting(value) {
    this.keyValuesTargeting = value;
  }

  getdayPartTargeting(value) {
    this.dayPartTargetingValues = value;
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
