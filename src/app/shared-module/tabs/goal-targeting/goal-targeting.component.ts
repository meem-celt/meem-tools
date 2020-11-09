import { Component, SimpleChanges, Input, Output, EventEmitter, ChangeDetectorRef, AfterViewChecked, OnChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { FormGroup, FormArray, FormBuilder } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import * as uuid from 'uuid';
import { bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-goal-targeting',
  templateUrl: './goal-targeting.component.html',
  styleUrls: ['./goal-targeting.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class GoalTargetingComponent implements OnChanges, AfterViewChecked{
  @Output() public goalDetailsChange = new EventEmitter<boolean>();
  @Input() goalDetails: any;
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
  tabName: string;
  tabDescription: string;
  goalId;
  sectionArr = [];
  public keyValue: FormArray;
  public keyValueForm: FormGroup;
  timeZoneForm: FormGroup;
  keyValuesTargeting;
  dayPartTargetingValues;
  timeZoneValue;
  times: Date = new Date();
  isInvalid = false;
  loaded = false;
  formLoadCounter = 0;
  formReloaded = true;
  constructor(private service: ApiService,
    private fieldCS: FieldControlService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private cdr : ChangeDetectorRef,
    private snackbarService:SnackbarService,
    private dataShare: DataShareService) {
    this.form = this.fieldCS.toFormGroup([]);
    this.formValues = new Object();
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.goalId = params['id'];
      this.form.status
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes.goalDetails && changes.goalDetails.currentValue) {
      this.goalDetails = changes.goalDetails.currentValue;
      this.getActivePreset();
    }
  }

  setActiveTabOnload() {
    setTimeout(() => {
      this.onTabSelect('inventoryTargeting', 'Inventory Targeting');
      this.formLoaded = true;
      this.loaded = true;
    }, 500);
  }
  
  ngAfterViewChecked() {
    this.cdr.detectChanges();   
  }

  getActivePreset() {
    this.service.getTabMenuList('GoalTargetingPreset').subscribe(result => {
      this.activePresetType = result.sort(function (first, second) { return first.orderingNumber - second.orderingNumber; });;;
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
        this.formLoadCounter += 1;
        if (result && result.results) {
          this.allFormConfigurations[form_name] = result.results;
          this.loadForm(form_name);
          this.cdr.detectChanges();
        }
        if (this.formLoadCounter % this.activePresetType.length === 0) {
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
    } else if (this.formArrayName === 'dayPartTargeting' && values) {
      if (values.dayParts && values) {
        values.dayParts.forEach(element => {
          if (element.endTime !== 'EXCLUDE') {
            element.endTime = this.setTime(element.endTime);
          }
          if (element.startTime !== 'EXCLUDE') {
            element.startTime = this.setTime(element.startTime);
          }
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
        this.timeZoneValue = values.timeZone;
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
                  a.value.push(el);
                });
              } else {
                a.value = element[field.key];
                if (field.key === 'midrollIndex') {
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

  createKeyValue(): FormGroup {
    return this.form.get(this.formArrayName)['controls'][0];
  }

  loadToFormControllerArray(processedFields) {
    this.form.addControl(this.formArrayName, this.fb.array([]));
    if (this.formArrayName === 'keyValueTargeting') {
      this.keyValueForm = this.fb.group({
        keyValueTargeting: this.fb.array([this.form.get(this.formArrayName)['controls'][0]])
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
      this.form.addControl(this.formArrayName, this.fb.array([]));
      processedFields.forEach(element => {
        (<FormArray>this.form.controls[this.formArrayName]).push(this.fieldCS.toFormGroup(element));
      });
      if (processedFields.length === 0) {
        (<FormArray>this.form.controls[this.formArrayName]).push(this.arrayGroup);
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

  getActiveTab() {
    return this.activePresetType.filter(el => el.form__name === this.activeTabName)[0];
  }

  getCount(formName) {
    if (this.allFormConfigurations[formName] && this.allFormConfigurations[formName][0].form.name === formName) {
      if (this.allFormConfigurations[formName][0].isArray) {
        let length;
        if (formName === 'keyValueTargeting') {
          if (this.formValues["keyValueTargeting"] && !this.keyValuesTargeting) {
            length = this.formValues["keyValueTargeting"].length;
          } else {
            length = this.keyValuesTargeting ? this.keyValuesTargeting.length : 0;
          }
        } else if (formName === 'dayPartTargeting') {
          if (this.formValues["dayPartTargeting"] && this.formValues["dayPartTargeting"].dayParts && !this.dayPartTargetingValues) {
            length = this.formValues["dayPartTargeting"].dayParts.length;
          } else {
            length = this.dayPartTargetingValues ? this.dayPartTargetingValues.length : 0;
          }
        } else {
          length = this.form.controls[this.allFormConfigurations[formName][0].form.name] ? this.form.controls[this.allFormConfigurations[formName][0].form.name].value.length : 0;
          if (length > 0) {
            const value = this.form.controls[this.allFormConfigurations[formName][0].form.name].value[0];
            if (Object.values(value).includes('')) {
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

  getHoursAndMInutes(value) {
    const startTimeHours = value.startTime.getHours() < 10 ? '0'.concat((value.startTime.getHours()).toString()) : (value.startTime.getHours()).toString();
    const startTimeMin = value.startTime.getMinutes() < 10 ? '0'.concat((value.startTime.getMinutes()).toString()) : (value.startTime.getMinutes()).toString();
    const endTimeHours = value.endTime.getHours() < 10 ? '0'.concat((value.endTime.getHours()).toString()) : (value.endTime.getHours()).toString();
    const endTimeMin = value.endTime.getMinutes() < 10 ? '0'.concat((value.endTime.getMinutes()).toString()) : (value.endTime.getMinutes()).toString();
    const startTime = startTimeHours.concat(':' + startTimeMin);
    const endTime = endTimeHours.concat(':' + endTimeMin);
    return {'startTime': startTime,'endTime':endTime};
  }

  setKeyValueForSubmission(data, sectionKeyValue) {
    let keyValPair = { 'key': '', 'operator': '', 'values': [] };
    if (data.key && data.values) {
      keyValPair.key = data.key.id;
      keyValPair.operator = data.operator;
      if (data.values && data.values != '') {
        data.values.filter(el => {
          keyValPair['values'].push(el.id);
        });
      }
      if (!Object.values(keyValPair).includes(undefined)) {
        sectionKeyValue.push(keyValPair);
      }
    }
    return sectionKeyValue;
  }


  setDayPartForSubmission(value, dayPartValue) {
    let time;
    let days = [];
    if (value.days.length >= 1) {
      days = value.days.join(',');
      if (value.startTime === 'EXCLUDE' && value.endTime === 'EXCLUDE') {
        time = { 'startTime': value.startTime, 'endTime': value.endTime };
      } else {
        if (value.startTime.getTime() !== value.endTime.getTime()) {
          time = this.getHoursAndMInutes(value);
        }
      }
    }
    if (days.length > 0 && time && time.startTime && time.endTime) {
      let obj = { 'days': days, 'startTime': time.startTime, 'endTime': time.endTime };
      if (Object.values(obj).length >= 1 && obj.days && obj.startTime && obj.endTime) {
        dayPartValue.dayParts.push(obj);
      }
    }
    return dayPartValue;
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
          if (preset.form__name === 'keyValueTargeting') {
            let keyValueArr = [];
            if (this.keyValuesTargeting) {
              this.keyValuesTargeting.forEach(element => {
                let sectionKeyValue = [];
                element.data.forEach(data => {
                  sectionKeyValue = this.setKeyValueForSubmission(data.value, sectionKeyValue);
                });
                if (sectionKeyValue.length > 0) {
                  keyValueArr.push(sectionKeyValue);
                }
              });
            } else {
              if (this.formValues["keyValueTargeting"]) {
                this.formValues["keyValueTargeting"].forEach(element => {
                  let sectionKeyValue = [];
                  element.forEach(data => {
                    sectionKeyValue = this.setKeyValueForSubmission(data, sectionKeyValue);
                  });
                  if (sectionKeyValue.length > 0) {
                    keyValueArr.push(sectionKeyValue);
                  }
                });
              }
            }
            submissionData['targetingJSON'][preset.form__name] = keyValueArr;
          }
          else if (preset.form__name === 'videoPositionTargeting') {
            let targetedPositions = [];
            const formValues = this.form.controls[this.allFormConfigurations[preset.form__name][0].form.name] ? this.form.controls[this.allFormConfigurations[preset.form__name][0].form.name].value : '';
            formValues.forEach(value => {
              let videoPosition = { 'positionType': '', 'podPositions': [] };
              if (!Object.values(value).includes('')) {
                if(value.podPositions && value.midrollIndex) {
                  videoPosition['midrollIndex'] = parseInt(value.midrollIndex);
                  videoPosition.positionType = value.positionType.id;
                  if(value.podPositions) {
                    value.podPositions.filter(el => {
                      videoPosition['podPositions'].push(el.id);
                    });
                  }
                }
                targetedPositions.push(videoPosition);
              }
            });
            submissionData['targetingJSON'][preset.form__name]['targetedPositions'] = targetedPositions;
          } else if (preset.form__name === 'dayPartTargeting') {
            let dayPartValue = { 'timeZone': '', 'dayParts': [] };
            if (this.timeZoneValue) {
              dayPartValue.timeZone = this.timeZoneValue;
              if (this.dayPartTargetingValues) {
                this.dayPartTargetingValues.forEach(value => {
                  dayPartValue = this.setDayPartForSubmission(value, dayPartValue);
                });
              } else {
                if (this.formValues['dayPartTargeting']) {
                  this.formValues['dayPartTargeting'].dayParts.forEach(value => {
                    value.days = value.days.map(el => { return el.name });
                    dayPartValue = this.setDayPartForSubmission(value, dayPartValue);
                  });
                }
              }
            }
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
    this.service.setGoalTargetingData(submissionData).subscribe(result => {
      if(result) {
        this.goalDetailsChange.emit(true);
        this.snackbarService.add({
          msg: 'Goal Targeting Updated',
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
    });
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

  setTime(timeValue) {
    let times: Date = new Date();
    let time = timeValue.split(':');
    times.setHours(parseInt(time[0]));
    times.setMinutes(parseInt(time[1]));
    return times;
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
    this.service.getGoalTargetingData(this.goalId).subscribe(result => {
      this.activePresetType.forEach(preset => {
        if(preset.form__name === 'frequencyCapping') {
          this.formValues["frequencyCapping"] = result['frequencyCapping'];
          this.dataShare.toggleTargetingReset({ 'isReset': true, 'data': this.formValues['frequencyCapping'], 'formName': 'frequencyCapping' });
        } else if (preset.form__name === 'keyValueTargeting' || preset.form__name === 'videoPositionTargeting') {
          this.formValues[preset.form__name] = [];
          this.formValues[preset.form__name] = result[preset.form__name];
          this.dataShare.toggleTargetingReset({ 'isReset': true, 'data': this.formValues[preset.form__name], 'formName': preset.form__name });
        } else if (preset.form__name === 'dayPartTargeting') {
          this.formValues[preset.form__name] = [];
          this.formValues[preset.form__name] = result[preset.form__name];
          this.dataShare.toggleTargetingReset({ 'isReset': true, 'data': this.formValues[preset.form__name], 'formName': preset.form__name });
        } else {
          this.formValues[preset.form__name] = [];
          this.formValues[preset.form__name] = result[preset.form__name];
          const formConfig = this.allFormConfigurations[preset.form__name];
          let fields = this.processIncludedDataForDropdown(formConfig[0].fields, preset.form__name);
          fields.forEach(field => {
            let value = field.value;
            this.form.controls[field.key].setValue(value);
          });
        } 
      });
      setTimeout(res => {
        this.formReloaded = true;
      },1500) 
    });
  }
}
