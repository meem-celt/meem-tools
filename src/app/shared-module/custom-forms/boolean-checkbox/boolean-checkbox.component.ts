import { Component, Input } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'app-boolean-checkbox',
  templateUrl: './boolean-checkbox.component.html',
  styleUrls: ['./boolean-checkbox.component.scss']
})
export class BooleanCheckboxComponent {

  @Input() fields: any;
  @Input() form: UntypedFormGroup;

  selected:boolean = false;

  constructor() { }

  ngAfterViewInit() {
    if (this.form.controls[this.fields.key].value) {
      this.selected = this.form.controls[this.fields.key].value;
    }
  }

  setValue() {
    this.selected = !this.selected
    this.form.controls[this.fields.key].setValue(this.selected);
  }

  // Function to Check Whether User has Entered Value
  checkForUserInput() {
    if (this.form.controls[this.fields.key].value.length < 1) {
      if (this.fields.showIsRequired) {
        this.form.setErrors({ 'customError': 'This is a mandatory field' });
        this.form.controls[this.fields.key].setErrors({ 'customError': 'This is a mandatory field' });
      }
    }
  }
}