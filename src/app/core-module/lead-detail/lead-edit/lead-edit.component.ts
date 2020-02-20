import { Component, OnChanges, SimpleChanges, ViewChild, Input, Output, EventEmitter} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';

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
    this.api.getFormConfig(3).subscribe((result) => {
      this.api.getLeadEditFormData(this.id).subscribe((leadFormData) => {
        if(result['fields']){
          for(let i = 0; i < result['fields'].length; i++){
            if(result['fields'][i]['key'] in leadFormData){
              if(result['fields'][i]["controlType"] == "typeheadDropdown"){
                if(leadFormData[result['fields'][i]['key']]['value'] && leadFormData[result['fields'][i]['key']]['id']){
                  Object.assign(result['fields'][i],
                                {'value': {
                                    'name': leadFormData[result['fields'][i]['key']]['value'],
                                    'id': leadFormData[result['fields'][i]['key']]['id']
                                  }
                                 }
                  );
                }
                else{
                  Object.assign(result['fields'][i],
                                {'value': {}
                                 }
                  );
                }

              }
              else if(result['fields'][i]["controlType"] == "tag"){
                if(leadFormData[result['fields'][i]['key']]['value']){
                  result['fields'][i]["value"] = JSON.parse(leadFormData[result['fields'][i]['key']]['value'].replace(/'/g, '"'));
                }
                else{
                  result['fields'][i]["value"] = []
                }
              }
              else{
                if(leadFormData[result['fields'][i]['key']]['value']){
                  Object.assign(result['fields'][i], {'value': leadFormData[result['fields'][i]['key']]['value']});
                }
                else{
                  Object.assign(result['fields'][i], {'value': []});
                }
              }
            }
          }
        }
        this.requiredFields = this.fieldCS.toFormFieldObjects(result['fields']);
        this.form = this.fieldCS.toExistingGroup(this.form, this.requiredFields);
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
