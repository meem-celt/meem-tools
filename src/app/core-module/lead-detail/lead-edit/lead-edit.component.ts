import { Component, OnChanges, SimpleChanges, ViewChild, Input, Output, EventEmitter} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';
import { formConfigName } from 'src/app/_config/formConfig.config';

@Component({
  selector: 'app-lead-edit',
  templateUrl: './lead-edit.component.html',
  styleUrls: ['./lead-edit.component.scss']
})
export class LeadEditComponent implements OnChanges {
  @Input() id: number;
  @Output() public leadUpdated = new EventEmitter<Boolean>();
  requiredFields: any[];
  optionalFields: any[];
  form: FormGroup;
  editButtonToggle: any;

  constructor(private dataShare: DataShareService,
      private router: Router,
      private fieldCS: FieldControlService,
      private api: ApiService
    ) {
    }

  ngOnChanges(changes: SimpleChanges) {
    // if (changes.id && changes.id.currentValue !== undefined) {
      this.id = changes.id.currentValue;
      this.form = this.fieldCS.toFormGroup([]);
      this.getForm();
      // this.dataShare.getToggleEditPaneState().subscribe(result => {
      //   if (this.router.url === result['activeURL']) {
      //     this.editButtonToggle = result['isOpened'];
      //   }
      // });
    // }
  }

  getForm() {
    let formFields = [];
    this.api.getFormGroupConfiguration(formConfigName.leadSummaryEdit).subscribe((result) => {
      
      this.api.getLeadEditFormData(this.id).subscribe((leadFormData) => {
        result.results.forEach(field => {
          if(field['fields']){
            formFields = this.fieldCS.populateFormData(field['fields'], leadFormData);
            this.requiredFields = this.fieldCS.toFormFieldObjects(formFields);
            this.form = this.fieldCS.toExistingGroup(this.form, this.requiredFields);
          }
        });
      });
    });
  }
  closeNav() {
    this.dataShare.toggleEditPaneState({ 'isOpened': false, 'activeURL': this.router.url });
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
    if ('leadOptions' in value) {
      let t = [];
      value['leadOptions'].forEach(option => {
        t.push(option["id"]);
      });
      data["leadOptions"] = t;
    }

    if(this.form.valid){
      this.api.patchLead(this.id, data).subscribe(result => {
        this.leadUpdated.emit(true);
      });
    }
  }
}
