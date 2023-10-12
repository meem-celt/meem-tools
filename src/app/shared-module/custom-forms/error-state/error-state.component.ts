import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, UntypedFormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';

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

  constructor(private router: Router) { }

  ngOnInit(): void {
    this.fieldControl = this.form.get(this.fields.key);
    let text = this.fields?.metaData?.requiredErrorMsg || this.fields.label || this.fields.errorLabel;
    this.formatText = text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }

  route() {
    if (!this.fields.metaData?.errorRoute) {
      return;
    }

    let errorArray = this.fieldControl.errors.customError.split(' ');
    let id = errorArray[errorArray.length - 1];

    if (isNaN(parseInt(id))) {
      return;
    }
    
    window.open(window.location.protocol + "//" + window.location.host + "/" + environment.base_url + this.fields.metaData.errorRoute + id);
  }
}
