import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-error-state',
  templateUrl: './error-state.component.html',
  styleUrls: ['./error-state.component.scss']
})
export class ErrorStateComponent {
  @Input() fields;
  @Input() form;

  constructor() { }

  get fieldControl() {
    return this.form.get(this.fields.key);
  }
}
