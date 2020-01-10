import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DataShareService } from '../../_services/dataShare.service';


import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { DropdownField } from 'src/app/shared-module/custom-forms/fields/dropdown-field';
import { TextboxField } from 'src/app/shared-module/custom-forms/fields/textbox-field';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';

@Component({
  selector: 'app-reactive-forms',
  templateUrl: './reactive-forms.component.html',
  styleUrls: ['./reactive-forms.component.scss']
})
export class ReactiveFormsComponent implements OnInit {
  questions: any[];
  form: FormGroup;
  constructor(private dataShare: DataShareService,
      private fieldCS: FieldControlService) { }

  ngOnInit() {
    this.questions = this.getQuestions();
    this.form = this.fieldCS.toFormGroup(this.questions);
  }

  closeNav() {
    this.dataShare.toggleAddState(false);
  }

  onSubmit() {
    console.log(this.form.value);
  }

  getQuestions() {

    let questions: BaseInputField<any>[] = [

      new DropdownField({
        key: 'advertiser',
        label: 'ADVERTISER',
        options: [
          {key: 'solid',  value: 'Solid'},
          {key: 'great',  value: 'Great'},
          {key: 'good',   value: 'Good'},
          {key: 'unproven', value: 'Unproven'}
        ],
        order: 3,
        placeHolder: 'Select advertiser'
        // required: true
      }),

      new TextboxField({
        key: 'lead_name',
        label: 'LEAD NAME',
        // value: 'Bombasto',
        // required: true,
        order: 1,
        placeHolder: 'Enter lead name'
      }),

      new TextboxField({
        key: 'sale_person',
        label: 'SALES PERSON',
        type: 'text',
        order: 2,
        placeHolder: 'Select sales person'
      })
    ];

    return questions.sort((a, b) => a.order - b.order);
  }

}
