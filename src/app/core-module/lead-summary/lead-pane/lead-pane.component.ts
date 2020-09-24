import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';
import { formConfigName } from 'src/app/_config/formConfig.config';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';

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
      private api: ApiService,
      private cdr: ChangeDetectorRef,
      private snackbarService: SnackbarService) { }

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
    let data = {};
    const value = this.form.value;
    if('name' in value) {
      data['name'] = value['name'];
    }
    if ('advertiser' in value && 'id' in value['advertiser']) {
      data['advertiser'] = parseInt(value['advertiser']['id']);
    }
    if ('agency' in value && 'id' in value['agency']) {
      data['agency'] = parseInt(value['agency']['id']);
    }
    if ('brand' in value && 'id' in value['brand']) {
      data['brand'] = parseInt(value['brand']['id']);
    }
    if ('salesPerson' in value && 'id' in value['salesPerson']) {
      data['salesPerson'] = parseInt(value['salesPerson']['id']);
    }
    // if('status' in value && 'id' in value['status']) {
    //   data['status'] = parseInt(value['status']['id']);
    // }
    if ('leadOptions' in value) {
      let t = [];
      value['leadOptions'].forEach(option => {
        t.push(option["id"]);
      });
      data["leadOptions"] = t;
    }

    if(this.form.valid){
      this.api.postLead(data).subscribe(result => {
        // add snackbar with success and failure
        // console.log(result);
        // this.leadUpdated.emit(true);
        this.snackbarService.add({
          iconClass: 'icon-approved',
          msg: 'Lead created successfully',
          action: [{
            text: 'close'
          }],
          timeout: 5000
        });
        this.form.reset();
        this.dataShare.toggleReloadDatatable(true);
        this.closeNav();
        this.cdr.detectChanges();
      });
    }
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
