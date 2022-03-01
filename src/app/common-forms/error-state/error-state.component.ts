import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-error-state',
  templateUrl: './error-state.component.html',
  styleUrls: ['./error-state.component.scss']
})
export class ErrorStateComponent {
  @Input() fields;
  @Input() form;
  @Input() rowForm;

  constructor() { }

  get fieldControl() {
    return this.form.get(this.fields.key);
  }
}
