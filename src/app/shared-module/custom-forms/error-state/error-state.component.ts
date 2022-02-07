import { Component, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-error-state',
  templateUrl: './error-state.component.html',
  styleUrls: ['./error-state.component.scss']
})
export class ErrorStateComponent {
  @Input() fields: any;
  @Input() form: FormGroup;
  @Input() rowForm: any;

  constructor() { }

  get fieldControl() {
    return this.form.get(this.fields.key);
  }
}
