import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from '../../../shared-module/custom-forms/_service/field-control.service';

@Component({
  selector: 'app-rate-details',
  templateUrl: './rate-details.component.html',
  styleUrls: ['./rate-details.component.scss']
})
export class RateDetailsComponent implements OnInit {

  form: FormGroup;
  formFields = [];
  title = 'rateDetailsComponent';

  // Expand and Collapse Booleans
  expandAll: boolean = false;
  collapseAll: boolean = false;

  // Search String
  searchString: string = '';

  constructor(
    private fieldCS: FieldControlService,
    private service: ApiService,
  ) {
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngOnInit(): void {
    this.getFormValues(this.title);
  }

  searchRateCard(evt) {
    this.searchString = evt.target.value;
  }

  getFormValues(formGroup) {
    this.service.getFormGroupConfiguration(formGroup).subscribe(result => {
      this.formFields = result.results[0].fields;
      this.form = this.fieldCS.toFormGroup(this.formFields);  
    })
  }

}
