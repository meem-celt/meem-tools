import { Component, Input } from '@angular/core';
import { FormGroup }        from '@angular/forms';
import { BaseInputField } from './base-input-field';

@Component({
  selector: 'app-input-fields',
  templateUrl: './input-fields.component.html',
  styleUrls: ['./input-fields.component.scss']
})
export class InputFieldsComponent {

  @Input() fields: BaseInputField<any>;
  @Input() form: FormGroup;
  get isValid() { return this.form.controls[this.fields.key].valid; }

}
