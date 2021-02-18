import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'wizard-goal-listing',
  templateUrl: './goal-listing.component.html',
  styleUrls: ['./goal-listing.component.scss']
})
export class GoalListingComponent implements OnInit {
  existing = true;
  submit = true;
  showDFP = false;
  form: FormGroup = this.fieldCS.toFormGroup([]);
  fields: BaseInputField<any>[];

  constructor(private fieldCS: FieldControlService,
    private api: ApiService) { }

  ngOnInit(): void {
    this.createNewForm();
  }

  createNewForm() {
    this.api.getFormGroupConfiguration('goalTemplate').subscribe(result => {
      if (result.results && result.results.length > 0 && result.results[0]['fields'] && result.results[0]['fields'].length > 0) {
        this.fields = this.fieldCS.toFormFieldObjects(result.results[0]['fields']);
        this.form = this.fieldCS.toExistingGroup(this.form, this.fields);
        this.form.controls['lineItemBulkUploadConfig'].valueChanges.subscribe(result => {
          if (result) {
            console.log(result);
          }
        });
      }
    });
  }

  submitForm(event) {

  }

}
