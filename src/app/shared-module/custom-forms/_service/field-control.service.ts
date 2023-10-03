import { Injectable } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, UntypedFormBuilder, Validators, FormGroup, FormArray } from '@angular/forms';
import { BaseInputField } from '../base-input.field';
import { TypeheadDropdownField } from '../typehead-dropdown/typehead-dropdown.field';
import { MultiSelectCheckboxDropdownField } from '../multi-select-checkbox-dropdown/multi-select-checkbox-dropdown.field';
import { MultiSelectCheckboxDropdownTogglableField } from '../multi-select-checkbox-dropdown-togglable/multi-select-checkbox-dropdown-togglable.field';
import { SingleDatePickerField } from '../single-date-picker/single-date-picker.field';
import { SingleDatePickerWithTimePickerField } from '../single-date-picker-with-timepicker/single-date-picker-with-timepicker.field';
import { TextboxField } from '../text-box/textbox.field';
import { DatePickerRangeField } from '../date-range-picker/datepicker-range.field';
import { TagField } from '../tags/tags.field';
import { ProgressChipsField } from '../progress-chips/progess-chips.field';
import { MultiSelectTypeheadDropdownField } from '../multi-select-typehead-drop-down/multi-select-typehead-drop-down.field';
import { InputFieldConfig } from '../../../_config/input-field.config';
import { MultiSelectCheckboxField } from '../multi-select-checkbox/multi-select-checkbox.field';
import { ValueRangeField } from '../value-range/value-range.field';
import { SimpleDropdownField } from '../simple-dropdown/simple-dropdown.field';
import { RadioField } from '../radio/radio.field'
import { MultiSelectCheckBoxOptionField } from '../multi-select-checkbox-options/multi-select-checkbox-options.field';
import { MultiSelectCheckboxDropdownSmallField } from '../multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small.field';
import { ComboDatepickerField } from '../combo-datepicker/combo-datepicker.field';
import { TimePickerField } from '../day-part/day-part-input-fields/time-picker/time-picker.field';
import { DiscountCalculatorField } from '../discount-calculator/discount-calculator.field';
import { UploadButtonField } from '../upload-button/upload-button.field';
import { DatePickerRangeWithTimepickerField } from '../date-range-picker-with-timepicker/datepicker-range-with-timepicker.field';
import { ComboFormDatepickerField } from '../combo-form-datepicker/combo-form-datepicker.field';
import { MonthPickerField } from '../month-picker/month-picker.field';
import { MonthRangePickerField } from '../month-range-picker/month-range-picker.field';
import { BasicDropdownField } from '../basic-dropdown/basic-dropdown.field';
import { ImageUploadField } from '../image-upload/image-upload.field';
import { ToggleField } from '../toggle-field/toggle-field.field';
import { TextAreaField } from '../text-area/text-area.field';
import { ContactField } from '../contact-field/contact-field.field';
import { CheckboxField } from '../checkbox/checkbox.field';
import { PercentageCalculatorField } from '../percentage-calculator/percentage-calculator.field';
import { DashboardDropdownField } from '../dashboard-dropdown/dashboard-dropdown.field';
import { DashboardMultiSelectDropdownField } from '../dashboard-multi-select-dropdown/dashboard-multi-select-dropdown.field';
import { YearPickerField } from '../year-picker/year-picker.field';
import { YearRangePickerField } from '../year-range-picker/year-range-picker.field';
import { FinancialYearPickerField } from '../financial-year-picker/financial-year-picker.field';
import { MultiInputFieldsField } from '../multi-input-fields/multi-input-fields.field';
import { addDays, format, lastDayOfMonth, parse, isSameDay, isValid } from 'date-fns/esm';
import { BooleanCheckboxField } from '../boolean-checkbox/boolean-checkbox.field';
import { ApiService } from 'src/app/_services/api.service';
import { TextboxEditorField } from '../text-box-editor/text-box-editor.field';
import { Utility } from 'src/app/_helper/utils';
import { lastValueFrom } from 'rxjs';
import { MultiDatepickerField } from '../multi-datepicker/multi-datepicker.field';
import { StatusIcon } from '../status-icon/status-icon.field';

@Injectable()
export class FieldControlService {
  constructor(private fb: UntypedFormBuilder) { }

  toFormGroupSingle(field: BaseInputField<any>) {
    let group: any = {};
    group[field.key] = field.required ? new UntypedFormControl(field.value || '', Validators.required)
      : new UntypedFormControl(field.value || '');
    return new UntypedFormGroup(group);
  }

  toFormGroup(fields: BaseInputField<any>[]) {
    let group: any = {};

    fields.forEach(field => {
      const value = { value: field.value, disabled: field.disabled };
      group[field.key] = field.required ? new UntypedFormControl(value || '', this.getValidatorList(field))
        : new UntypedFormControl(value || '', this.getValidatorList(field));
    });
    return new UntypedFormGroup(group);
  }

  getValidatorList(field: BaseInputField<any>) {
    let validator = [];
    if (field.required) {
      validator.push(Validators.required);
    }
    if (field.minLength > 0) {
      validator.push(Validators.minLength(field.minLength));
    }
    if (field.maxLength > 0) {
      validator.push(Validators.maxLength(field.maxLength));
    }
    if (field.regex && field.regex.length > 0) {
      validator.push(Validators.pattern(field.regex));
    }
    return validator;
  }


  toExistingGroupSingle(formGroup: UntypedFormGroup, field: BaseInputField<any>) {
    // let control = field.required ? new FormControl(field.value || '', Validators.required) : new FormControl(field.value || '');
    let control = new UntypedFormControl(field.value || '', this.getValidatorList(field));
    formGroup.addControl(field.key, control);
    return formGroup;
  }

  toExistingGroup(formGroup: UntypedFormGroup, fields: BaseInputField<any>[]) {
    fields.forEach(field => {
      const value = { value: field.value, disabled: field.disabled };
      let control = new UntypedFormControl(value || '', this.getValidatorList(field));
      formGroup.addControl(field.key, control);
    });
    return formGroup;
  }

  removeExistingFormControlUsingKey(formGroup: UntypedFormGroup, keys: string[]) {
    keys.forEach(key => {
      formGroup.removeControl(key);
    });
    return formGroup;
  }

  removeExistingFormObjectsUsingKey(formObjects: BaseInputField<any>[], keys: string[]) {
    keys.forEach(key => {
      const index = formObjects.map(el => el.key).indexOf(key);
      if (index !== -1) {
        formObjects.splice(index, 1);
      }
    })
    return formObjects;
  }

  toFormFieldObjectsSingle(field: any) {
    let control;
    switch (field['controlType']) {
      case (InputFieldConfig.typeheadDropdown):
        control = new TypeheadDropdownField(field);
        break;
      case (InputFieldConfig.multiSelectCheckboxDropdown):
        control = new MultiSelectCheckboxDropdownField(field);
        break;
      case (InputFieldConfig.multiSelectCheckboxDropdownTogglable):
        control = new MultiSelectCheckboxDropdownTogglableField(field);
        break;
      case (InputFieldConfig.singleDatePicker):
        control = new SingleDatePickerField(field);
        break;
      case (InputFieldConfig.singleDatePickerWithTimePicker):
        control = new SingleDatePickerWithTimePickerField(field);
        break;
      case (InputFieldConfig.textbox):
        control = new TextboxField(field);
        break;
      case (InputFieldConfig.textboxEditor):
        control = new TextboxEditorField(field);
        break;
      case (InputFieldConfig.datepickerRange):
        control = new DatePickerRangeField(field);
        break;
      case (InputFieldConfig.tag):
        control = new TagField(field);
        break;
      case (InputFieldConfig.progressChips):
        control = new ProgressChipsField(field);
        break;
      case (InputFieldConfig.multiSelectCheckbox):
        control = new MultiSelectCheckboxField(field);
        break;
      case (InputFieldConfig.valueRange):
        control = new ValueRangeField(field);
        break;
      case (InputFieldConfig.multiSelectDropDown):
        control = new MultiSelectTypeheadDropdownField(field);
        break;
      case (InputFieldConfig.dropdown):
        control = new SimpleDropdownField(field);
        break;
      case (InputFieldConfig.multiSelectCheckboxOption):
        control = new MultiSelectCheckBoxOptionField(field);
        break;
      case (InputFieldConfig.multiSelectCheckboxDropdownSmall):
        control = new MultiSelectCheckboxDropdownSmallField(field);
        break;
      case (InputFieldConfig.comboDatepicker):
        control = new ComboDatepickerField(field);
        break;
      case (InputFieldConfig.timePicker):
        control = new TimePickerField(field);
        break;
      case (InputFieldConfig.comboFormDatepicker):
        control = new ComboFormDatepickerField(field);
        break;
      case (InputFieldConfig.radio):
        control = new RadioField(field);
        break;
      case (InputFieldConfig.monthPicker):
        control = new MonthPickerField(field);
        break;
      case (InputFieldConfig.monthRangePicker):
        control = new MonthRangePickerField(field);
        break;
      case (InputFieldConfig.basicDropdown):
        control = new BasicDropdownField(field);
        break;
      case (InputFieldConfig.imageUpload):
        control = new ImageUploadField(field);
        break;
      case (InputFieldConfig.toggle):
        control = new ToggleField(field);
        break;
      case (InputFieldConfig.discountCalculator):
        control = new DiscountCalculatorField(field);
        break;
      case (InputFieldConfig.uploadButton):
        control = new UploadButtonField(field);
        break;
      case (InputFieldConfig.datepickerRangeWithTimepicker):
        control = new DatePickerRangeWithTimepickerField(field);
        break;
      case (InputFieldConfig.textArea):
        control = new TextAreaField(field);
        break;
      case (InputFieldConfig.contact):
        control = new ContactField(field);
        break;
      case (InputFieldConfig.booleanCheckbox):
        control = new BooleanCheckboxField(field);
        break;
      case (InputFieldConfig.checkbox):
        control = new CheckboxField(field);
        break;
      case (InputFieldConfig.percentageCalculator):
        control = new PercentageCalculatorField(field);
        break;
      case (InputFieldConfig.dashboardDropdown):
        control = new DashboardDropdownField(field);
        break;
      case (InputFieldConfig.dashboardMultiSelectDropdown):
        control = new DashboardMultiSelectDropdownField(field);
        break;
      case (InputFieldConfig.yearRangePicker):
        control = new YearRangePickerField(field);
        break;
      case (InputFieldConfig.financialYearPicker):
        control = new FinancialYearPickerField(field);
        break;
      case (InputFieldConfig.yearPicker):
        control = new YearPickerField(field);
        break;
      case (InputFieldConfig.multiInputFields):
        control = new MultiInputFieldsField(field);
        break;
      case (InputFieldConfig.multiDatepicker):
        control = new MultiDatepickerField(field);
        break;
      case (InputFieldConfig.statusIcon):
          control = new StatusIcon(field);
          break;
      default:
        control = null;
        break;
    }
    return control;
  }

  toFormFieldObjects(json: any[]) {
    let fields: BaseInputField<any>[] = [];
    json.forEach(field => {
      let control = this.toFormFieldObjectsSingle(field);
      if (control !== null)
        fields.push(control);
    });
    return fields;
  }

  toExistingFormFieldObjects(fields, json: any[]) {
    json.forEach(field => {
      let control = this.toFormFieldObjectsSingle(field);
      if (control !== null)
        fields.push(control);
    });
    return fields.sort(function (first, second) { return first.orderingNumber - second.orderingNumber; });
  }

  duplicateEntityName(name) {
    name = 'copy_'.concat(name);
    return name;
  }

  setCustomFieldsData(patchData: any, customFields: any[]) {
    customFields = customFields.filter(field => field?.metaData?.['isCustomField']);
    if (customFields?.length) {
      customFields.forEach(field => {
        if (field.key) {
          let formattedCustomFields = {};          
          formattedCustomFields[field.key] = patchData[field.key];
          const customFieldKey = field?.metaData?.['customFieldDict'] ?? 'customFields';
          patchData[customFieldKey] = patchData?.[customFieldKey] ?? {};
          patchData[customFieldKey] = {...patchData[customFieldKey], ...formattedCustomFields};
          delete patchData[field.key];
        }
      });
    }
    return patchData;
  }

  populateValuesToFormFields(formFields, values) {
    formFields.forEach(field => {
      if (values.hasOwnProperty(field['key'])) {
        if (typeof values[field['key']] != 'object' || (values[field['key']] && Object.keys(values[field['key']]).length)) {
          field['value'] = values[field['key']];
        }
      } else {
        let split_field = field.metaData?.['customFieldDict'] ? field.metaData['customFieldDict'].concat('__' + field['key']) : field['key'];
        split_field = split_field.split('__');
        // Max depth is 1
        if (values.hasOwnProperty(split_field[0]) && values[split_field[0]] && values[split_field[0]].hasOwnProperty(split_field[1])) {
          if (typeof values[field['key']] != 'object' || Object.keys(values[split_field[0]][split_field[1]]).length) {
            field['value'] = values[split_field[0]][split_field[1]];
          }
        }
      }
    });
    return formFields;
  }

  getRequestParams(params,formControls,fieldKey,submissionData) {
    let data = [];
    let obj;
    if (formControls[fieldKey].value) {
      formControls[fieldKey].value.map(el => { data.push((el.id).toString()); });
      if (data.length > 0) {
        Object.keys(params[fieldKey]['paramKeys']).forEach((key) => {
          obj = {};
          if (params[fieldKey]['paramKeys'][key]['key_alias'] === "") {
            obj[fieldKey] = data;
          } else {
            obj[params[fieldKey]['paramKeys'][key]['key_alias']] = data;
          }
          if (params[fieldKey]['query_parameter']) {
            submissionData[fieldKey] = data;
          }
          if (submissionData.hasOwnProperty(key)) {
            let data = JSON.parse(submissionData[key]);
            let object = {
              ...data,
              ...obj
            };
            submissionData[key] = JSON.stringify(object);
          } else {
            submissionData[key] = JSON.stringify(obj);
          }
        });
      }
    }
    return submissionData;
  }

  getValidValue(value) {
    let data = {};
    Object.keys(value).forEach(key => {
      if (value.hasOwnProperty(key) && (value[key] || value[key] === false)) {
        data[key] = value[key];
      }
    });
    return data;
  }

  setDisabledState(formFields, flag) {
    formFields.forEach(field => {
      field['disabled'] = flag;
    });
    return formFields;
  }

  setTime(date, value, end = false) {
    if (value) {
      let startHours = value.split(':')[0];
      let startMins = value.split(':')[1];
      date.setHours(startHours);
      date.setMinutes(startMins);
    } else {
      if (end) {
        date.setHours('23');
        date.setMinutes('59');
      } else {
        date.setHours('00');
        date.setMinutes('00');
      }
    }
    return date;
  }

  setValueToFormControl(formGroup: UntypedFormGroup, formFields, value = null) {
    formFields.forEach(field => {
      if (formGroup.get(field['key'])) {
        switch (field['controlType']) {
          case (InputFieldConfig.singleDatePicker):
            if (value) {
              if (value[field['key']] && typeof (value[field['key']]) === 'string' && value[field['key']].includes('T')) {
                value[field['key']] = new Date(value[field['key']]).toISOString().split('T')[0];
                formGroup.controls[field['key']].setValue(parse(value[field['key']], 'yyyy-MM-dd', new Date()));
              } else {
                if (value[field['key']]) {
                  formGroup.controls[field['key']].setValue(parse(value[field['key']], 'yyyy-MM-dd', new Date()));
                }
              }
            }
            break;
          case (InputFieldConfig.datepickerRange):
          case (InputFieldConfig.monthRangePicker):     
            if (field.metaData['range_keys']) {
              const startKey = field.metaData['range_keys']['start_date'];
              const endKey = field.metaData['range_keys']['end_date'];
              if (value && value[startKey] && value[endKey]) {
                formGroup.controls[field['key']].setValue(value[startKey].concat(",", value[endKey]));
              } else if(value && value[field['key']]) {
                formGroup.controls[field['key']].setValue(value[field['key']]);
              }
            }
            break;
          case (InputFieldConfig.datepickerRangeWithTimepicker):
            if ('metaData' in field && 'range_keys' in field.metaData && value !== null) {
              let startKey, startTime, endKey, endTime, startDate, endDate, validDate= true;
              if (field.metaData['range_keys'].hasOwnProperty("start_dateTime") &&
                field.metaData['range_keys'].hasOwnProperty("end_dateTime")) {
                startKey = field.metaData['range_keys']['start_dateTime'];
                startTime = field.metaData['range_keys']['start_dateTime'];
                endKey = field.metaData['range_keys']['end_dateTime'];
                endTime = field.metaData['range_keys']['end_dateTime'];
                value[startKey] = value[startKey] ? value[startKey] : new Date();
                value[endKey] = value[endKey] ? value[endKey] : addDays(new Date(), 1);
                startDate = new Date(value[startKey].toString().replace("Z", "")); // new Date(value[startKey]);
                endDate = new Date(value[endKey].toString().replace("Z", "")); // new Date(value[endKey]);
                let regex = new RegExp(/(?:.*)(?:[01]\d|2[0123]):(?:[012345]\d):(?:[012345]\d)(?:.*)/);
                if (!regex.test(value[startKey])) {
                  startDate.setHours('00');
                  startDate.setMinutes('00');
                }
                if (!regex.test(value[endKey])) {
                  endDate.setHours('23');
                  endDate.setMinutes('59');
                }
              } else {
                startKey = field.metaData['range_keys']['start_date'];
                startTime = field.metaData['range_keys']['start_time'];
                endKey = field.metaData['range_keys']['end_date'];
                endTime = field.metaData['range_keys']['end_time'];
                if (value.hasOwnProperty(startKey)) {
                  startDate = new Date(value[startKey]);
                  startDate = this.setTime(startDate, value[startTime]);
                } else {
                  validDate = false;
                }
                if (value.hasOwnProperty(endKey)) {
                  endDate = new Date(value[endKey]);
                  endDate = this.setTime(endDate, value[endTime], true);
                } else {
                  validDate = false;
                }
              }
              if (startDate && endDate && validDate) {
                formGroup.controls[field['key']].setValue([startDate, endDate]);
              }else{
                formGroup.controls[field['key']].setValue(null);
                formGroup.controls[field['key']].setErrors({'incorrect': true,'customError':`Please enter a valid ${field?.label?.toLowerCase()}`});
              }
            }
            break;
          case (InputFieldConfig.progressChips):
            if (field && field['value']) {
              if (field['value']['id']) {
                formGroup.controls[field['key']].setValue(field['value']['id']);
              } else {
                formGroup.controls[field['key']].setValue(field['value']);
              }
            }
            break;
          case (InputFieldConfig.typeheadDropdown):
            if ((formGroup.controls[field['key']].value === undefined && formGroup.controls[field['key']].value !== field['value']) ||
              (formGroup.controls[field['key']].value === null && formGroup.controls[field['key']].value !== field['value']) ||
              (Utility.getIdFromObject(formGroup.controls[field['key']].value) &&
                Utility.getIdFromObject(field['value']) &&
                Utility.getIdFromObject(formGroup.controls[field['key']].value) !== Utility.getIdFromObject(field['value']))) {
              formGroup.controls[field['key']].setValue(field['value']);
            }
            break;
          case (InputFieldConfig.multiInputFields):
            if (field['value'] !== undefined && Array.isArray(field['value']) && field['value'].length > 0) {
              const new_valid_value = this.getValidValueFromArray(field['value']);
              if (new_valid_value && Array.isArray(new_valid_value) && new_valid_value.length > 0) {
                formGroup.controls[field['key']].setValue(new_valid_value);
              }
            }
            break;
          case (InputFieldConfig.percentageCalculator):
            if (field['value']) {
              formGroup.controls[field['key']].setValue(field['value']);
            }
            break;
          case (InputFieldConfig.radio):
            if (JSON.stringify(field['value']) !== JSON.stringify(formGroup.controls[field['key']].value)) {
              formGroup.controls[field['key']].setValue(field['value']);
            }
            break;
          default:
            formGroup.controls[field['key']].setValue(field['value']);
            break;
        }
      }
    });
  }

  getValidValueFromArray(value: any[]) {
    let new_value = [];
    value.forEach((element: any) => {
      let newValue = { ...element };
      if (element?.extra_data) {
        delete newValue.extra_data;
        newValue = { ...newValue, ...element.extra_data };
      }
      const check = Object.keys(newValue).some((key) => newValue[key]);
      if (check) {
        new_value.push(newValue);
      }
    });
    return new_value;
  }

  setDisabledOnUpdate(formFields, flag, permission) {
    formFields.forEach(field => {
      if (permission == 'view' || (flag && field.isDisabledOnUpdate)) {
        field['disabled'] = true;
      }
    });
    return formFields;
  }

  populateFormData(formFields: any[], leadFormData: any = {}) {
    for (let i = 0; i < formFields.length; i++) {
      if (formFields[i]['key'] in leadFormData) {
        if (formFields[i]["controlType"] == InputFieldConfig.typeheadDropdown) {
          if (leadFormData[formFields[i]['key']]['value'] && leadFormData[formFields[i]['key']]['id']) {
            Object.assign(formFields[i],
              {
                'value': {
                  'name': leadFormData[formFields[i]['key']]['value'],
                  'id': leadFormData[formFields[i]['key']]['id']
                }
              }
            );
          }
          else {
            Object.assign(formFields[i],
              {
                'value': {}
              }
            );
          }
        } else if (formFields[i]["controlType"] == InputFieldConfig.tag) {
          if (leadFormData[formFields[i]['key']]['value']) {
            formFields[i]["value"] = JSON.parse(leadFormData[formFields[i]['key']]['value'].replace(/'/g, '"'));
          }
          else {
            formFields[i]["value"] = []
          }
        } else {
          if (leadFormData[formFields[i]['key']]['value']) {
            Object.assign(formFields[i], { 'value': leadFormData[formFields[i]['key']]['value'] });
          }
          else {
            Object.assign(formFields[i], { 'value': [] });
          }
        }
      }
    }
    return formFields;
  }

  toValuesExceptional(formFields: BaseInputField<any>[], formValue: any, isEdit = false) {
    let values = {};
    formFields.forEach((field) => {
      switch (field['controlType']) {
        case (InputFieldConfig.singleDatePicker):
          if (field['key'] && formValue && formValue[field['key']]) {
            values[field['key']] = format(new Date(formValue[field['key']]), "yyyy-MM-dd");
          }
          break;
        case (InputFieldConfig.datepickerRange):
        case (InputFieldConfig.monthRangePicker):
        case (InputFieldConfig.datepickerRangeWithTimepicker):
          if (formValue[field['key']]) {
            if ('metaData' in field && 'range_keys' in field.metaData) {
              let dates = formValue[field['key']];
              if (!Array.isArray(dates)) {
                dates = dates.split(",");
              }
              if (dates.length === 2) {
                if (dates[0] && new Date(dates[0]) && dates[0].toString() !== "Invalid Date" &&
                  dates[1] && new Date(dates[1]) && dates[1].toString() !== "Invalid Date") {
                  let temp = {};
                  if ('start_dateTime' in field['metaData']['range_keys']) {
                    temp[field['metaData']['range_keys']['start_dateTime'] as string] = format(new Date(dates[0]), "yyyy-MM-dd'T'HH:mm:ss");
                  }
                  if ('end_dateTime' in field['metaData']['range_keys']) {
                    temp[field['metaData']['range_keys']['end_dateTime'] as string] = format(new Date(dates[1]), "yyyy-MM-dd'T'HH:mm:ss");
                  }
                  if ('start_date' in field['metaData']['range_keys']) {
                    temp[field['metaData']['range_keys']['start_date'] as string] = format(new Date(dates[0]), "yyyy-MM-dd");
                  }
                  if ('end_date' in field['metaData']['range_keys']) {
                    temp[field['metaData']['range_keys']['end_date'] as string] = format(new Date(dates[1]), "yyyy-MM-dd");
                  }
                  if ('start_time' in field['metaData']['range_keys']) {
                    temp[field['metaData']['range_keys']['start_time'] as string] = format(new Date(dates[0]), "HH:mm:ss");
                  }
                  if ('end_time' in field['metaData']['range_keys']) {
                    temp[field['metaData']['range_keys']['end_time'] as string] = format(new Date(dates[1]), "HH:mm:ss");
                  }
                  values = Object.assign(values, temp);
                }
              }
            } else {
              values[field['key']] = formValue[field['key']];
            }
          }
          break;
        case (InputFieldConfig.multiInputFields):
          if (formValue[field['key']] !== undefined && Array.isArray(formValue[field['key']])) {
            let save = false;
            let allValues = formValue[field['key']].map((el: any) => {
              let row = false;
              for (let i = 0; i < Object.keys(el).length; i++) {
                if (el[Object.keys(el)[i]]) {
                  row = true;
                  break;
                }
              }
              return row;
            });
            for (let i = 0; i < allValues.length; i++) {
              if (allValues[i]) {
                save = true;
                break;
              }
            }
            if (save) {
              formValue[field['key']] = formValue[field['key']].map((el: any) => {
                let newObj = Object.assign({}, el);
                for (let key in newObj) {
                  if (newObj[key] === undefined) {
                    newObj[key] = null;
                  }
                }
                if (field['metaData']?.['customFields']) {
                  let customFieldsMapping = [...field['metaData']['customFields']];
                  customFieldsMapping = customFieldsMapping.map((field: any) => { 
                    return { 
                      key: field.key, 
                      metaData: { 
                        isCustomField: true, 
                        customFieldDict: field?.metaData?.customFieldDict ?? 'customFields' 
                      } 
                    };
                  });
                  newObj = this.setCustomFieldsData(newObj, customFieldsMapping);
                }
                return newObj;
              }); 
              values[field['key']] = formValue[field['key']];
            }
          }
          break;
        case (InputFieldConfig.typeheadDropdown):
          let initial_value = this.initialDefaultValueStartDateToday(field, formValue, true, isEdit);
          if (field['metaData']['forAPI']) {
            values[field['metaData']['forAPI']] = formValue[field['key']]['id'];
          } else if(initial_value) {
            values[field['key']] = initial_value;
          } else {
            values[field['key']] = formValue[field['key']];
          }
          break;
        case (InputFieldConfig.textbox):
          if (['number','revenue'].includes(field?.metaData?.['type'])) {
            if (formValue[field['key']] === null || formValue[field['key']] === undefined) {
              values[field['key']] = 0;
            } else {
              if (formValue[field['key']].toString().includes(',')) {
                formValue[field['key']] = formValue[field['key']].toString().replaceAll(',', '');
              }
              values[field['key']] = isNaN(Number(formValue[field['key']])) ? 0 : Number(formValue[field['key']]);
            }
          } else {
            values[field['key']] = formValue[field['key']];
          }
          break;
        default:
          if (field['metaData']['forAPI']) {
            values[field['metaData']['forAPI']] = formValue[field['key']]['id'];
          } else {
            values[field['key']] = formValue[field['key']];
          }
          break;
      }
    });
    return values;
  }

  combineFieldsIntoSingleField(meta, fields, values) {
    if (meta?.combineFields && meta?.key) {
      let processedFields = {};
      fields.forEach(field => {
        if (field.metaData.combineField && values.hasOwnProperty(field.key)) {
          processedFields[field.key] = values[field.key];
          delete values[field.key];
        }
      })
      Object.keys(processedFields).length > 0 ? values[meta.key] = JSON.stringify(processedFields) : true;
    }
    return values;
  }

  initialDefaultValueStartDateToday(field: BaseInputField<any>, formValue: any, processed: boolean, isEdit: boolean) {
    if (!formValue.hasOwnProperty(field['key']) || (formValue.hasOwnProperty(field['key']) && !formValue[field['key']])) {
      if (field?.metaData?.lookUp && field.metaData?.lookUp.hasOwnProperty('setValueForToday') && field.metaData?.lookUp.setValueForToday.hasOwnProperty('value')
        && !isEdit) {
        if (field.metaData?.lookUp?.lookUpKey && field.metaData?.lookUp?.startDate && field.metaData.lookUp?.dateRangeLookUp) {
          let val = formValue[field.metaData.lookUp.lookUpKey];
          if (val && val.length > 1 && val[0] && isSameDay(new Date(), new Date(val[0]))) {
            let initial_value = field.metaData.lookUp.setValueForToday.value
            if (processed) {
              return initial_value;
            } else if (initial_value.hasOwnProperty('id')) {
              return initial_value['id'];
            } else if (Number.isInteger(initial_value)) {
              return initial_value;
            }
          }
        }
      }
      return false;
    }
  }

  toValues(formFields: BaseInputField<any>[], formValue: any, isEdit = false, form: FormGroup = null) {
    let values = {};
    formFields.forEach((field) => {
      switch (field['controlType']) {
        case (InputFieldConfig.typeheadDropdown):
          let initial_value = this.initialDefaultValueStartDateToday(field, formValue, false, isEdit);
            if (field['metaData'].hasOwnProperty('customFieldForPost') && formValue[field['key']] && formValue[field['key']].hasOwnProperty(field['metaData']['customFieldForPost'])) {
              if(field['metaData']['customFieldForPostByKey']) {
                values[field['key']] = { [field['metaData']['customFieldForPostByKey']] : formValue[field['key']][field['metaData']['customFieldForPost']]};
              } else {
                values[field['key']] = formValue[field['key']][field['metaData']['customFieldForPost']]
              }
            } else if (formValue[field['key']] && formValue[field['key']].hasOwnProperty("id")) {
              values[field['key']] = formValue[field['key']]['id'];
            } else if (formValue[field['key']] && (typeof formValue[field['key']] === 'string' || typeof formValue[field['key']] === 'number' )) {
              values[field['key']] = formValue[field['key']];
            } else if (initial_value) {
              values[field['key']] = initial_value;
            } else if (formValue[field['key']] === null || formValue[field['key']] === undefined) {
              values[field['key']] = null;
            }
          break;
        case (InputFieldConfig.datepickerRange):
        case (InputFieldConfig.monthRangePicker):
        case (InputFieldConfig.comboFormDatepicker):
        case (InputFieldConfig.datepickerRangeWithTimepicker):
          if (formValue[field['key']]) {
            if ('metaData' in field && 'range_keys' in field.metaData) {
              let dates = formValue[field['key']];
              if (!Array.isArray(dates)) {
                dates = dates.split(",");
              }
              if (dates.length === 2 && dates[0] && new Date(dates[0]) && dates[0].toString() !== "Invalid Date" &&
                dates[1] && new Date(dates[1]) && dates[1].toString() !== "Invalid Date") {
                let temp = {};
                if ('start_dateTime' in field['metaData']['range_keys']) {
                  temp[field['metaData']['range_keys']['start_dateTime'] as string] = format(new Date(dates[0]), "yyyy-MM-dd'T'HH:mm:ss");
                }
                if ('end_dateTime' in field['metaData']['range_keys']) {
                  temp[field['metaData']['range_keys']['end_dateTime'] as string] = format(new Date(dates[1]), "yyyy-MM-dd'T'HH:mm:ss");
                }
                if ('start_date' in field['metaData']['range_keys']) {
                  temp[field['metaData']['range_keys']['start_date'] as string] = format(new Date(dates[0]), "yyyy-MM-dd");
                }
                if ('end_date' in field['metaData']['range_keys']) {
                  temp[field['metaData']['range_keys']['end_date'] as string] = format(new Date(dates[1]), "yyyy-MM-dd");
                }
                if ('start_time' in field['metaData']['range_keys']) {
                  temp[field['metaData']['range_keys']['start_time'] as string] = format(new Date(dates[0]), "HH:mm:ss");
                }
                if ('end_time' in field['metaData']['range_keys']) {
                  temp[field['metaData']['range_keys']['end_time'] as string] = format(new Date(dates[1]), "HH:mm:ss");
                }
                values = Object.assign(values, temp);
              } else if (dates.length === 1) {
                let temp = {};
                if ('start_date' in field['metaData']['range_keys']) {
                  temp[field['metaData']['range_keys']['start_date'] as string] = dates[0];
                } else {
                  console.error("error in admin config");
                }
                values = Object.assign(values, temp);
              }
            } else {
              values[field['key']] = formValue[field['key']];
            }
          }
          break;
        case (InputFieldConfig.singleDatePicker):
          if (field['key'] && formValue && formValue[field['key']]) {
            values[field['key']] = format(new Date(formValue[field['key']]), "yyyy-MM-dd");
          }
          break;
        case (InputFieldConfig.singleDatePickerWithTimePicker):
          const value = formValue[field['key']];
          values[field['key']] = format(new Date(value), "yyyy-MM-dd'T'HH:mm:ss");
          break;
        case (InputFieldConfig.radio):
          if (formValue[field['key']]) {
            if (field['metaData']?.['useIdName']) {
              values[field['key']] = formValue[field['key']]['id'];
            } else {
              values[field['key']] = formValue[field['key']];
            }
          }
          break;
        case (InputFieldConfig.progressChips):
          if (formValue[field['key']]) {
            values[field['key']] = formValue[field['key']];
          }
          break;
        case (InputFieldConfig.tag):
        case (InputFieldConfig.multiSelectCheckboxDropdownTogglable):
        case (InputFieldConfig.multiSelectDropDown):
          if (formValue[field['key']]) {
            if (formValue[field['key']].length > 0 && formValue[field['key']][0].hasOwnProperty('id') && !field['metaData']['useObject']) {
              values[field['key']] = formValue[field['key']].filter(el => el.id).map(el => el.id);
            } else if ((formValue[field['key']].length > 0 && Number.isInteger(formValue[field['key']][0])) || formValue[field['key']].length == 0) {
              values[field['key']] = formValue[field['key']];
            }
          }
          break;
        case (InputFieldConfig.imageUpload):
          if (formValue[field['key']] && typeof formValue[field['key']] != "string") {
            values[field['key']] = formValue[field['key']];
          }
          break;
        case (InputFieldConfig.monthPicker):
          if ('metaData' in field && 'range_keys' in field.metaData) {
            if ('start_date' in field.metaData['range_keys']) {
              values[field['metaData']['range_keys']['start_date'] as string] = formValue[field['key']];
            }
            if ('end_date' in field.metaData['range_keys']) {
              values[field['metaData']['range_keys']['end_date'] as string] = format(lastDayOfMonth(new Date(formValue[field['key']])), 'yyyy-MM-dd');
            }
          } else {
            values[field['key']] = formValue[field['key']];
          }
          break;
        case (InputFieldConfig.multiInputFields):
          if (formValue[field['key']] !== undefined && Array.isArray(formValue[field['key']])) {
            let localFormValue = form ? [] : formValue;
            let save = true;
            const meta = field?.metaData?.['checkForMandatoryFields'] ?? [];
            const checkForValidFieldsIfNotEdited = field?.metaData?.['checkForValidFieldsIfNotEdited'] ?? [];
            (form.controls[field['key']] as FormArray).controls.forEach((control: FormGroup, index: number) => {
              const rawValue = control.getRawValue();
              const isControlTouched = ((control.touched && control.dirty) || (checkForValidFieldsIfNotEdited.length > 0 && (!control.touched || !control.dirty) && Utility.checkIfMandatoryKeysHasData(checkForValidFieldsIfNotEdited, rawValue))) ? true : false;
              if (isControlTouched && Utility.checkIfMandatoryKeysHasData(meta, rawValue)) {
                localFormValue.push(Object.assign(rawValue, { 'index': index }));
                if (save && Object.keys(rawValue).length == 0) {
                  save = false;
                }
              }
            });
            if (save) {
              localFormValue = localFormValue.map((el: any) => {
                let newObj = Object.assign({}, el);
                const multiInputFormFields = JSON.parse(sessionStorage.getItem('multiInputFormFields'));
                for (let key in newObj) {
                  const fieldConfig = multiInputFormFields?.[(field['key'])].filter(el => el.key === key);
                  if (newObj[key] === undefined || (newObj[key] === null && !isEdit)) {
                    delete newObj[key];
                  } else if(fieldConfig?.[0]?.['metaData']?.['customFieldForPost'] && newObj[key].hasOwnProperty(fieldConfig[0]['metaData']['customFieldForPost'])) {
                    newObj[key] = newObj[key][fieldConfig[0]['metaData']['customFieldForPost']];
                  } else if (newObj[key]?.id) {
                    newObj[key] = newObj[key].id;
                  } else if(typeof(newObj[key]) === 'object' && !isNaN(Date.parse(newObj[key]))) {
                    newObj[key] = format(newObj[key], 'yyyy-MM-dd');
                  } else if((typeof(newObj[key]) === 'string' && newObj[key]?.includes(',') && isValid(new Date(newObj[key].split(',')[0])))
                  || (Array.isArray(newObj[key]) && newObj[key].length === 2 && newObj[key].every(el => isValid(new Date(el))) )) {
                    newObj ={...newObj, ...this.toValues(fieldConfig, {[key] : newObj[key]})};
                  } else if (Array.isArray(newObj[key]) && newObj[key].length > 0) {
                    if (newObj[key].length > 0 && newObj[key][0].hasOwnProperty('id')) {
                      newObj[key] = newObj[key].filter(el => el.id).map(el => el.id);
                    }
                  }
                }
                if(multiInputFormFields && multiInputFormFields.hasOwnProperty(field['key']) && multiInputFormFields?.[(field['key'])]) {
                  newObj = this.setCustomFieldsData(newObj, multiInputFormFields[(field['key'])]);
                }
                return newObj;
              });
              values[field['key']] = localFormValue;
            }
          }
          values[field['key']] = values[field['key']] ? values[field['key']] : [];
          break;
        case (InputFieldConfig.textbox):
          if (['number','revenue'].includes(field?.metaData?.['type'])) {
            if (formValue[field['key']] === null || formValue[field['key']] === undefined) {
              values[field['key']] = 0;
            } else {
              if (formValue[field['key']].toString().includes(',')) {
                formValue[field['key']] = formValue[field['key']].toString().replaceAll(',', '');
              }
              values[field['key']] = isNaN(Number(formValue[field['key']])) ? 0 : Number(formValue[field['key']]);
            }
          } else {
            values[field['key']] = formValue[field['key']];
          }
          break;
        default:
          values[field['key']] = formValue[field['key']];
          break;
      }
      if (values[field['key']] === undefined || (values[field['key']] === null && !isEdit)) {
        delete values[field['key']];
      }
    });
    return values;
  }

  toArrayOfFormFieldObjects(fieldArray: any) {
    let processedArray = [];
    for (let index = 0; index < fieldArray.length; index++) {
      const fields = fieldArray[index];
      processedArray.push(this.toFormFieldObjects(fields));
    }
    return processedArray;
  }


  toArrayController(arrayName: string, form: UntypedFormGroup, fields: UntypedFormGroup) {
    form.addControl(arrayName, this.fb.array([fields]));
    return form;
  }

  getMetaKeys(fields) {
    let keys = [];
    fields.forEach(field => {
      switch (field['controlType']) {
        case (InputFieldConfig.datepickerRange):
        case (InputFieldConfig.monthRangePicker):
          if ('metaData' in field && 'range_keys' in field.metaData) {
            if (field.metaData['range_keys'].hasOwnProperty('start_date')) {
              keys.push(field.metaData['range_keys']['start_date'])
            }
            if (field.metaData['range_keys'].hasOwnProperty('end_date')) {
              keys.push(field.metaData['range_keys']['end_date'])
            }
          }
          break;
        case (InputFieldConfig.datepickerRangeWithTimepicker):
          if ('metaData' in field && 'range_keys' in field.metaData) {
            if (field.metaData.hasOwnProperty('range_keys') && field.metaData['range_keys'].hasOwnProperty('start_date')) {
              keys.push(field.metaData['range_keys']['start_date']);
            }
            if (field.metaData.hasOwnProperty('range_keys') && field.metaData['range_keys'].hasOwnProperty('end_date')) {
              keys.push(field.metaData['range_keys']['end_date']);
            }
            if (field.metaData.hasOwnProperty('range_keys') && field.metaData['range_keys'].hasOwnProperty('start_time')) {
              keys.push(field.metaData['range_keys']['start_time']);
            }
            if (field.metaData.hasOwnProperty('range_keys') && field.metaData['range_keys'].hasOwnProperty('end_time')) {
              keys.push(field.metaData['range_keys']['end_time']);
            }
            if (field.metaData.hasOwnProperty('range_keys') && field.metaData['range_keys'].hasOwnProperty('end_dateTime')) {
              keys.push(field.metaData['range_keys']['end_dateTime']);
            }
            if (field.metaData.hasOwnProperty('range_keys') && field.metaData['range_keys'].hasOwnProperty('start_dateTime')) {
              keys.push(field.metaData['range_keys']['start_dateTime']);
            }
          }
          break;
        case (InputFieldConfig.datepickerRangeWithTimepicker):
          if ('metaData' in field && 'range_keys' in field.metaData) {
            keys.push(field.metaData['range_keys']['start_date'])
            keys.push(field.metaData['range_keys']['end_date'])
            keys.push(field.metaData['range_keys']['start_time'])
            keys.push(field.metaData['range_keys']['end_time'])
          }
          break;
        case (InputFieldConfig.typeheadDropdown):
          if ('metaData' in field && 'additional_keys' in field.metaData) {
            field.metaData['additional_keys'].forEach(addnlKey => keys.push(addnlKey));
          }
          break;
        case (InputFieldConfig.simpleDropDown):
          if ('metaData' in field && 'additional_keys' in field.metaData) {
            field.metaData['additional_keys'].forEach(addnlKey => keys.push(addnlKey));
          }
          break;
      }
    });
    return keys;
  }

  toFormDataFromJSON(values) {
    const formData = new FormData();
    Object.keys(values).forEach(key => {
      if (values[key] !== null && values[key] !== undefined) {
        if (Array.isArray(values[key])) {
          if (values[key].length > 0) {
            values[key].forEach(v => {
              formData.append(key, v);
            });
          }
        } else {
          formData.append(key, values[key]);
        }
      } else {
        formData.append(key, '');
      }
    });
    return formData;
  }

  checkForValidation(form: any, fields: any, formArrayNames: any) {
    let isValid = true;
    if (form.errors && Object.keys(form.errors).length > 0) {
      isValid = false;
    } else {
      fields.some(res => {
        if (res.required) {
          if (Array.isArray(form.getRawValue()[res.key])) {
            if (form.getRawValue()[res.key].length <= 0) {
              isValid = false;
            }
          } else {
            if (form.getRawValue()[res.key]) {
              if (form.controls[res.key].errors && Object.keys(form.controls[res.key].errors).length > 0) {
                isValid = false;
              }
            } else {
              isValid = false;
            }
          }
        } else {
          if (form.controls[res.key].errors && Object.keys(form.controls[res.key].errors).length > 0) {
            isValid = false;
          }
        }
      });
    }
    return isValid;
  }

  getDynamicFormName(field: BaseInputField<any>, value: any) {
    let additionalFormName = '';
    if (field['dynamicFieldPrefix']) {
      additionalFormName = field['dynamicFieldPrefix'].toString().concat('_');
    }
    additionalFormName += field['key'].toString().concat('_');
    if (value.hasOwnProperty('name')) {
      additionalFormName += value['name'].toString();
    } else if (field['controlType'] === InputFieldConfig.radio) {
      additionalFormName += value.toString().replaceAll(' ', '');
    } else if (field['controlType'] === InputFieldConfig.dashboardDropdown) {
      additionalFormName += value[field?.['metaData']?.['labelField'] || 'name'].toString();
    } else {
      additionalFormName += value.toString();
    }
    return additionalFormName;
  }

  getProcessedData(data) {
    if (data && data.hasOwnProperty("id") && data.hasOwnProperty("name")) {
      data = data['id'];
    } else if (data && Array.isArray(data) && data.length > 0 && data[0].hasOwnProperty("id")) {
      data = data.map(el => el.id);
    }
    return data;
  }

  async getDynamicField(fields: BaseInputField<any>[], apiService: ApiService, data: any, completedFields: string[] = [], additionalFields: BaseInputField<any>[] = []) {
    const dynamicFields = [...fields, ...additionalFields].filter(field => field.isDynamic && !completedFields.includes(field.key));
    if (!dynamicFields.length) {
      return additionalFields;
    }
    completedFields = [...completedFields, ...dynamicFields.map(field => field.key)];
    for (let i = 0; i < dynamicFields.length; i++) {
      let dynamicField = dynamicFields[i];
      let newFields = await this.getFormFields([...fields, ...additionalFields], dynamicField, apiService, data);
      additionalFields = [...additionalFields, ...newFields];
    }
    return await this.getDynamicField(fields, apiService, data, completedFields, additionalFields);
  }

  async getFormFields(allFields: BaseInputField<any>[], field: BaseInputField<any>, apiService: ApiService, data: any) {
    let fields = this.toFormFieldObjects([field]);
    fields = this.populateValuesToFormFields(fields, data);
    let formGroup: UntypedFormGroup = this.toFormGroup(fields);
    this.setValueToFormControl(formGroup, fields, data);
    if (!formGroup.controls[field.key].value) {
      return [];
    }
    let dynamicFields: BaseInputField<any>[] = await lastValueFrom(apiService.getFormGroupConfiguration(this.getDynamicFormName(field, formGroup.controls[field.key].value))).then((result: any) => {
      return result?.results?.length ? result.results[0].fields : [];
    });
    dynamicFields = dynamicFields.filter(field => !allFields.find(el => el.key == field.key));
    return dynamicFields;
  }
}
