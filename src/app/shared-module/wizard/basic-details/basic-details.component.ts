import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FieldControlService } from '../../../shared-module/custom-forms/_service/field-control.service';

@Component({
  selector: 'app-basic-details',
  templateUrl: './basic-details.component.html',
  styleUrls: ['./basic-details.component.scss']
})
export class BasicDetailsComponent implements OnInit {

  @Input() submitForm: boolean;

  fields: any[] = [];
  form: FormGroup;
  title = 'basicDetailsComponent';

  constructor(
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private service: ApiService,
  ) {
    this.form = this.fieldCS.toFormGroup([]);
    this.dataShare.getWizardRightClick().subscribe(click => {
      if (click) {
        this.onSubmit();
      }
    })
  }

  ngOnInit(): void {
    this.getFormValues(this.title);
  }

  getFormValues(formGroup) {
    this.service.getFormGroupConfiguration(formGroup).subscribe(result => {
      if (Array.isArray(result.results)) {
        this.loadForm(result.results);
      }
    })
  }

  onSubmit() {
    const values = this.form.getRawValue();

    // Get the initial object, append new values, and set it back to local storage.
    let currentVal = JSON.parse(localStorage.getItem('lineItem'));
    let newVal = { ...currentVal, ...values }

    localStorage.setItem('lineItem', JSON.stringify(newVal));
  }

  loadForm(formData) {
    formData.forEach(fields => {
      this.fields = this.fieldCS.toExistingFormFieldObjects(this.fields, fields['fields']);
      this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
    });
    if (localStorage.getItem('lineItem')) {
      let values = JSON.parse(localStorage.getItem('lineItem'));
      let valueKeys = Object.keys(values);

      Object.keys(this.form.controls).forEach(key => {
        if (valueKeys.includes(key)) {
          this.form.get(key).setValue(values[key]);
        }
      })
    }
  }
}
