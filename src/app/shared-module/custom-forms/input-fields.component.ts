import { Component, Input } from '@angular/core';
import { FormGroup }        from '@angular/forms';


@Component({
  selector: 'app-input-fields',
  templateUrl: './input-fields.component.html',
  styleUrls: ['./input-fields.component.scss']
})
export class InputFieldsComponent {
  @Input() fields: any;
  @Input() form: FormGroup;

  constructor() {
  }  

  get isValid() {
    return this.form.controls[this.fields.key].valid; 
  }
}
