import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from '../../../shared-module/custom-forms/_service/field-control.service';

@Component({
  selector: 'app-basic-details',
  templateUrl: './basic-details.component.html',
  styleUrls: ['./basic-details.component.scss']
})
export class BasicDetailsComponent implements OnInit {

  form: FormGroup;
  formFields = [];
  title = 'basicDetailsComponent';

  constructor(
    private fieldCS: FieldControlService,
    private service: ApiService,
  ) {
    this.form = this.fieldCS.toFormGroup([]);
  }

  ngOnInit(): void {
    this.getFormValues(this.title);
  }

  getFormValues(formGroup) {
    this.service.getFormGroupConfiguration(formGroup).subscribe(result => {
      this.formFields = result.results[0].fields;
      this.form = this.fieldCS.toFormGroup(this.formFields);  
    })
  }

}
