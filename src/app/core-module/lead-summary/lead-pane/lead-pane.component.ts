import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';
import { formConfigName } from 'src/app/_config/formConfig.config';

@Component({
  selector: 'app-lead-pane',
  templateUrl: './lead-pane.component.html',
  styleUrls: ['./lead-pane.component.scss']
})
export class LeadPaneComponent implements OnInit {
  requiredFields: any[];
  optionalFields: any[];

  form: FormGroup;
  addButtonToggle: boolean;

  constructor(private dataShare: DataShareService,
    private router: Router,
      private fieldCS: FieldControlService,
      private api: ApiService) { }

  ngOnInit() {
    this.form = this.fieldCS.toFormGroup([]);
    this.getForm();
    this.getAdditionalForm();
    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
      }
    });
  }

  validator() {
    this.form.controls['status'].valueChanges.subscribe(val => {
      if (val === 'confirmed') {
        this.form.controls['date_range'].disable();
      } else {
        this.form.controls['date_range'].enable();;
      }
    });
  }

  closeNav() {
    this.dataShare.toggleAddState({'isOpened': false, 'activeURL': this.router.url});
  }

  onSubmit() {
  }

  getForm() {
    this.api.getFormGroupConfiguration(formConfigName.leadSummaryCreate).subscribe((result) => {
      const formFields = result.results;
      formFields.forEach(fields => {
        this.requiredFields = this.fieldCS.toFormFieldObjects(fields['fields']);
        this.form = this.fieldCS.toExistingGroup(this.form, this.requiredFields);
      });
    });
  }

  getAdditionalForm() {
    this.api.getFormGroupConfiguration(formConfigName.leadSummaryCreateAdditional).subscribe((result) => {
      result.results.forEach(fields => {
        this.optionalFields = this.fieldCS.toFormFieldObjects(fields['fields']);
        this.form = this.fieldCS.toExistingGroup(this.form, this.optionalFields);
      });
    });
  }

}
