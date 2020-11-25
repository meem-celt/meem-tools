import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { debounceTime } from 'rxjs/operators';
import { FieldControlService } from '../../../shared-module/custom-forms/_service/field-control.service';

@Component({
  selector: 'app-rate-details',
  templateUrl: './rate-details.component.html',
  styleUrls: ['./rate-details.component.scss']
})
export class RateDetailsComponent implements OnInit {

  @Input() submitForm: boolean;

  form: FormGroup;
  fields: any[] = [];
  title = 'rateDetailsComponent';

  // Expand and Collapse Booleans
  expandAll: boolean = false;
  collapseAll: boolean = false;
  formLoaded: boolean = false;

  // Rate Card Id & Journey
  selectedRateCardId = {};
  selectedRateCardJourney = {};

  // Search String
  searchString: string = '';

  constructor(
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private service: ApiService,
  ) {
    this.form = this.fieldCS.toFormGroup([]);
    this.dataShare.getWizardRightClick().subscribe(click => {
      let data = JSON.parse(localStorage.getItem('lineItem'));
      if (click && !data.rateCard) {
        this.onSubmit();
      }
    })
    this.dataShare.getRateCardJourney().subscribe(result => {
      if (Object.entries(result).length > 0) {
        this.selectedRateCardJourney = result;
        this.setFormValues();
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

  // Set Form Values Based on rate card selection
  setFormValues() {
    if (Object.entries(this.selectedRateCardJourney).length > 0 && this.formLoaded) {
      this.form.get('rateCard').setValue(this.selectedRateCardJourney['journey']);
      this.form.get('originalRate').setValue(this.selectedRateCardJourney['rateCard']['value']);
    }
  }

  onSubmit() {
    const values = this.form.getRawValue();

    // Get the initial object, append new values, and set it back to local storage.
    let currentVal = JSON.parse(localStorage.getItem('lineItem'));
    let newVal = { ...currentVal, ...values }

    localStorage.setItem('lineItem', JSON.stringify(newVal));
  }

  setDisabledInputs() {
    let disabledInputs = ['rateCard', 'originalRate', 'original_value', 'value'];

    disabledInputs.forEach(input => {
      this.form.get(input).disable();
    })
  }

  searchRateCard(ev) {
    this.searchString = ev.target.value;
  }

  loadForm(formData) {
    formData.forEach(fields => {
      this.fields = this.fieldCS.toExistingFormFieldObjects(this.fields, fields['fields']);
      this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
      this.setDisabledInputs();
    });

    // Subscribe to form changes to set rates.
    this.form
      .valueChanges
      .pipe(debounceTime(500))
      .subscribe(val => {
        if (val.rate && val.quantity) {
          this.form.get('original_value').setValue(this.form.get('originalRate').value * val.quantity);
          this.form.get('value').setValue(val.rate * val.quantity);
        }
      })

    if (localStorage.getItem('lineItem')) {
      let values = JSON.parse(localStorage.getItem('lineItem'));
      let valueKeys = Object.keys(values);

      Object.keys(this.form.controls).forEach(key => {
        if (valueKeys.includes(key)) {
          this.form.get(key).setValue(values[key]);
        }
      })
    }
    this.formLoaded = true;
    this.setFormValues();
  }

}
