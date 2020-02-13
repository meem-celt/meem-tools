import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { BaseInputField } from '../base-input-field';
import { TypeheadDropdownField } from '../typehead-dropdown/typehead-dropdown-field';
import { MultiSelectCheckboxDropdownField } from '../multi-select-checkbox-dropdown/multi-select-checkbox-dropdown-field';
import { SingleDatePickerField } from '../single-date-picker/single-date-picker-field';
import { TextboxField } from '../text-box/textbox-field';
import { DatePickerRangeField } from '../date-range-picker/datepicker-range-field';
import { TagField } from '../tags/tags.field';
import { ProgressChipsField } from '../progress-chips/progess-chips.field';
import { InputFieldConfig } from '../../_config/input-field.config';
import { MultiSelectCheckboxField } from '../multi-select-checkbox/multi-select-checkbox-field';
import { ValueRangeField } from '../value-range/value-range-field';



@Injectable()
export class FieldControlService {
  constructor() { }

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
      case (InputFieldConfig.typeheadDropdown):
        control = new TypeheadDropdownField(field);
        break;
      case (InputFieldConfig.multiSelectCheckboxDropdown):
        control = new MultiSelectCheckboxDropdownField(field);
        break;
      case (InputFieldConfig.singleDatePicker):
        control = new SingleDatePickerField(field);
        break;
      case (InputFieldConfig.textbox):
        control = new TextboxField(field);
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
      default:
        control = null;
        break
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
}
