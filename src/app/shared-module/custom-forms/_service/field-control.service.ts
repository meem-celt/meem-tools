import { Injectable }   from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { BaseInputField } from '../base-input-field';



@Injectable()
export class FieldControlService {
  constructor() { }

  toFormGroup(fields: BaseInputField<any>[] ) {
    let group: any = {};

    fields.forEach(field => {
      group[field.key] = field.required ? new FormControl(field.value || '', Validators.required)
                                              : new FormControl(field.value || '');
    });
    return new FormGroup(group);
  }

  toFormFieldObjects(json: any[]) {
    // json.forEach(field => {
    //   if 
    // });
  }
}