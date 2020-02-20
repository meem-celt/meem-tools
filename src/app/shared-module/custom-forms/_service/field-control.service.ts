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

  addFormArrayFieldToExistingGroup(formGroup: FormGroup, fields: BaseInputField<any>[], formArrayKey: string) {
    // console.log(fields);
    // let group = this.toFormGroup(fields);
    // console.log(group);
    // let control = new FormArray([group]);
    // formGroup.addControl(formArrayKey, control);
    // return formGroup;
    // console.log(fields);

    let arrayControl = new FormArray([]);
    console.log(formArrayKey);
    formGroup.addControl(formArrayKey, arrayControl);
    fields.forEach(field => {
      let control = field.required ? new FormControl(field.value || '', Validators.required) : new FormControl(field.value || '');
      // formGroup.addControl(field.key, control);
      // console.log(control);
      // arrayControl.addControl([control]);
      (<FormArray>formGroup.controls[formArrayKey]).push(new FormControl(field.key));
    });
    // // let control = this.toController(fields);
    // // console.log(control);
    // console.log(formGroup);
    return formGroup;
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

  toController(fields: BaseInputField<any>[]) {
    let controller = this.toFormGroup([]);
    console.log(typeof fields);
    console.log(fields);
    for (let index = 0; index < fields.length; index++) {
      const field = fields[index];
      let control = field.required ? new FormControl(field.value || '', Validators.required) : new FormControl(field.value || '');
      // formGroup.addControl(field.key, control);
      console.log(control);
      controller.addControl(field.key, control);
    }
    return controller;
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
        default:
          control = null;
          break
      }
      if (control !== null)
        fields.push(control);
    });
    return fields;
  }

  toArrayController(arrayName: string, form: FormGroup, fields: FormGroup) {
    form.addControl(arrayName, this.fb.array([fields]));
    return form;
  }
}
