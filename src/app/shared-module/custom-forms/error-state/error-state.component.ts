import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, UntypedFormControl, UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'app-error-state',
  templateUrl: './error-state.component.html'
})
export class ErrorStateComponent implements OnInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Input() rowForm: any;
  fieldControl: AbstractControl;

  ngOnInit(): void {
    this.fieldControl = this.form.get(this.fields.key);
  }

  formatText(text: string) {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }
}
