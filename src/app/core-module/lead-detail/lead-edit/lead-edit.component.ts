import { Component, OnChanges, SimpleChanges, ViewChild, Input} from '@angular/core';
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
                Object.assign(result['fields'][i],
                              {'value': {
                                  'name': leadFormData[result['fields'][i]['key']]['value'],
                                  'id': leadFormData[result['fields'][i]['key']]['id']
                                }
                               }
                );
              }
              else if(result['fields'][i]["controlType"] == "tag"){
                result['fields'][i]["value"] = JSON.parse(leadFormData[result['fields'][i]['key']]['value'].replace(/'/g, '"'));
              }
              else{
                Object.assign(result['fields'][i], {'value': leadFormData[result['fields'][i]['key']]['value']});
              }
            }
          }
        }
        console.log(result['fields']);
        this.requiredFields = this.fieldCS.toFormFieldObjects(result['fields']);
        this.form = this.fieldCS.toExistingGroup(this.form, this.requiredFields);
        console.log(this.form);
      });

    });
  }
  closeNav() {
    this.dataShare.toggleEditPaneState({ 'isOpened': false, 'activeURL': this.router.url });
  }
}
