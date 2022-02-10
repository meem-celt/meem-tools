import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';


@Component({
  selector: 'app-input-fields',
  templateUrl: './input-fields.component.html',
  styleUrls: ['./input-fields.component.scss'],
  host: { class: 'mb-4'} 
})
export class InputFieldsComponent {
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() formName: string;
  @Input() rowForm;
  @Input() uploadFormGroup: string;
  @Input() isTargeting: boolean;
  @Output() valueChanges = new EventEmitter();

  constructor() {
  }

  ngAfterViewInit() {
  }
  get isValid() {
    return this.form.controls[this.fields.key].valid;
  }

  getExcludingParams($event) {
    this.valueChanges.emit($event);
  }
}