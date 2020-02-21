import { Injectable } from '@angular/core';
import { FormControl, FormGroup, FormArray, FormBuilder, Validators } from '@angular/forms';
import { BaseInputField } from '../base-input-field';
import { TypeheadDropdownField } from '../typehead-dropdown/typehead-dropdown-field';
import { MultiSelectCheckboxDropdownField } from '../multi-select-checkbox-dropdown/multi-select-checkbox-dropdown-field';
import { SingleDatePickerField } from '../single-date-picker/single-date-picker-field';
import { TextboxField } from '../text-box/textbox-field';
import { DatePickerRangeField } from '../date-range-picker/datepicker-range-field';
import { TagField } from '../tags/tags.field';
import { ProgressChipsField } from '../progress-chips/progess-chips.field';
import { MultiSelectTypeheadDropdownField } from '../multi-select-typehead-drop-down/multi-select-typehead-dropdown-field';



@Injectable()
export class FieldControlService {
  constructor(private fb: FormBuilder) { }

  toFormGroupSingle(field: BaseInputField<any>) {
    let group: any = {};
    group[field.key] = field.required ? new FormControl(field.value || '', Validators.required)
      : new FormControl(field.value || '');
    return new FormGroup(group);
  }

  toFormGroup(fields: BaseInputField<any>[]) {
    let group: any = {};

    fields.forEach(field => {
      group[field.key] = field.required ? new FormControl(field.value || '', Validators.required)
        : new FormControl(field.value || '');
    });
    return new FormGroup(group);
  }


  toExistingGroupSingle(formGroup: FormGroup, field: BaseInputField<any>) {
    let control = field.required ? new FormControl(field.value || '', Validators.required) : new FormControl(field.value || '');
    formGroup.addControl(field.key, control);
    return formGroup;
  }

  toExistingGroup(formGroup: FormGroup, fields: BaseInputField<any>[]) {
    fields.forEach(field => {
      let control = field.required ? new FormControl(field.value || '', Validators.required) : new FormControl(field.value || '');
      formGroup.addControl(field.key, control);
    });
    return formGroup;
  }

  toFormFieldObjectsSingle(field: any) {
    let control;
    switch (field['controlType']) {
      case ("typeheadDropdown"):
        control = new TypeheadDropdownField(field);
        break;
      case ("multiSelectCheckboxDropdown"):
        control = new MultiSelectCheckboxDropdownField(field);
        break;
      case ("singleDatePicker"):
        control = new SingleDatePickerField(field);
        break;
      case ("textbox"):
        control = new TextboxField(field);
        break;
      case ("datepickerRange"):
        control = new DatePickerRangeField(field);
        break;
      case ("tag"):
        control = new TagField(field);
        break;
      case ("progressChips"):
        control = new ProgressChipsField(field);
        break;
      case ("multiSelectDropDown"):
        control = new MultiSelectTypeheadDropdownField(field);
        break;
      default:
        control = null;
        break
    }
    return control;
  }

  toFormFieldObjects(json: any[]) {
    let fields: BaseInputField<any>[] = [];
    json.forEach(field => {
      let control;
      switch (field['controlType']) {
        case ("typeheadDropdown"):
          control = new TypeheadDropdownField(field);
          break;
        case ("multiSelectCheckboxDropdown"):
          control = new MultiSelectCheckboxDropdownField(field);
          break;
        case ("singleDatePicker"):
          control = new SingleDatePickerField(field);
          break;
        case ("textbox"):
          control = new TextboxField(field);
          break;
        case ("datepickerRange"):
          control = new DatePickerRangeField(field);
          break;
        case ("tag"):
          control = new TagField(field);
          break;
        case ("progressChips"):
          control = new ProgressChipsField(field);
          break;
        case ("multiSelectDropDown"):
          control = new MultiSelectTypeheadDropdownField(field);
          break;
        default:
          control = null;
          break
      }
      if (control !== null)
        fields.push(control);
    });
    return fields;
  }

  populateFormData(formFields: any[], leadFormData: any = {}){
    for(let i = 0; i < formFields.length; i++){
      if(formFields[i]['key'] in leadFormData){
        if(formFields[i]["controlType"] == "typeheadDropdown"){
          if(leadFormData[formFields[i]['key']]['value'] && leadFormData[formFields[i]['key']]['id']){
            Object.assign(formFields[i],
                          {'value': {
                              'name': leadFormData[formFields[i]['key']]['value'],
                              'id': leadFormData[formFields[i]['key']]['id']
                            }
                           }
            );
          }
          else{
            Object.assign(formFields[i],
                          {'value': {}
                           }
            );
          }

        }
        else if(formFields[i]["controlType"] == "tag"){
          if(leadFormData[formFields[i]['key']]['value']){
            formFields[i]["value"] = JSON.parse(leadFormData[formFields[i]['key']]['value'].replace(/'/g, '"'));
          }
          else{
            formFields[i]["value"] = []
          }
        }
        else{
          if(leadFormData[formFields[i]['key']]['value']){
            Object.assign(formFields[i], {'value': leadFormData[formFields[i]['key']]['value']});
          }
          else{
            Object.assign(formFields[i], {'value': []});
          }
        }
      }
    }
    return formFields;
  }

  toArrayOfFormFieldObjects(fieldArray: any){
    let processedArray = [];
    for (let index = 0; index < fieldArray.length; index++) {
      const fields = fieldArray[index];
      processedArray.push(this.toFormFieldObjects(fields));
    }
    return processedArray;
  }


  toArrayController(arrayName: string, form: FormGroup, fields: FormGroup) {
    form.addControl(arrayName, this.fb.array([fields]));
    return form;
  }
}
