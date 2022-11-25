import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'app-error-state',
  templateUrl: './error-state.component.html'
})
export class ErrorStateComponent implements OnInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Input() rowForm: any;
  fieldControl: AbstractControl;
  formatText: string;

  ngOnInit(): void {
    this.fieldControl = this.form.get(this.fields.key);
    let text = this.fields?.metaData?.requiredErrorMsg || this.fields.label || this.fields.errorLabel;
    this.formatText = text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }
}
