import { Component, Input } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'app-error-state',
  templateUrl: './error-state.component.html'
})
export class ErrorStateComponent {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Input() rowForm: any;

  constructor() { }

  get fieldControl() {
    return this.form.get(this.fields.key);
  }

  formatText(text){
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }
}
