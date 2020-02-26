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
  data = {};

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
      this.dataShare.getToggleEditPaneState().subscribe(result => {
        if (this.router.url === result['activeURL']) {
          this.editButtonToggle = result['isOpened'];
        }
      });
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
    this.data["name"] = this.form.value["name"];
    if(typeof this.form.value["advertiser"] == 'number'){
      this.data["advertiser"] = this.form.value["advertiser"];
    }
    if(typeof this.form.value["agency"] == 'number'){
      this.data["agency"] = this.form.value["agency"];
    }
    if(typeof this.form.value["brand"] == 'number'){
      this.data["brand"] = this.form.value["brand"];
    }
    if(typeof this.form.value["salesPerson"] == 'number'){
      this.data["salesPerson"] = this.form.value["salesPerson"];
    }
    this.data["leadOptions"] = [];
    for(let option in this.form.value["leadOptions"]){
      this.data["leadOptions"].push(this.form.value["leadOptions"][option]["id"]);
    }
    if(this.form.valid){
      this.api.patchLead(this.id, this.data).subscribe(result => {
        this.leadUpdated.emit(true);
      });

    }
  }
}
