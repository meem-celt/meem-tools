import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DataShareService } from '../../_services/dataShare.service';


import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { TypeheadDropdownField } from 'src/app/shared-module/custom-forms/typehead-dropdown/typehead-dropdown-field';
import { TextboxField } from 'src/app/shared-module/custom-forms/text-box/textbox-field';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { DatePickerRangeField } from 'src/app/shared-module/custom-forms/date-range-picker/datepicker-range-field';
import { ProgressChipsField } from 'src/app/shared-module/custom-forms/progress-chips/progess-chips.field';
import { TagField } from 'src/app/shared-module/custom-forms/tags/tags.field';

@Component({
  selector: 'app-reactive-forms',
  templateUrl: './reactive-forms.component.html',
  styleUrls: ['./reactive-forms.component.scss']
})
export class ReactiveFormsComponent implements OnInit {

  questions: any[];
  form: FormGroup;
  addButtonToggle: boolean;

  constructor(private dataShare: DataShareService,
      private fieldCS: FieldControlService) { }

  ngOnInit() {
    this.questions = this.getQuestions();
    this.form = this.fieldCS.toFormGroup(this.questions);
    this.dataShare.gettoggleAddState().subscribe(result => {
      this.addButtonToggle = result;
    });
  }

  closeNav() {
    this.dataShare.toggleAddState(false);
  }

  onSubmit() {
    console.log(this.form.value);
  }

  getQuestions() {

    let questions: BaseInputField<any>[] = [

      new TypeheadDropdownField({
        key: 'advertiser',
        label: 'ADVERTISER',
        order: 2,
        placeHolder: 'Select advertiser',
        // value: {name: 'Vivo Mobile India Pvt Ltd', id: 86},
        url: 'core/advertiser/?fields=id,name&',
        // required: true
      }),

      new TextboxField({
        key: 'lead_name',
        label: 'LEAD NAME',
        order: 1,
        placeHolder: 'Enter lead name',
        value: null
      }),

      new TextboxField({
        key: 'sale_person',
        label: 'SALES PERSON',
        type: 'text',
        order: 5,
        placeHolder: 'Select sales person',
        value: 'Sachin'
      }),
      
      new DatePickerRangeField({
        key: 'date_range',
        label: 'DATE RANGE',
        type: 'text',
        order: 3,
        placeHolder: '',
        value: null
      }),

      new ProgressChipsField({
        key: 'status',
        label: 'STATUS',
        order: 4,
        value: 'booked',
        options: [
          {key: 'booked',  value: 'Booked'},
          {key: 'confirmed',  value: 'Confirmed'},
          {key: 'negotiation',  value: 'Negotiation'},
          {key: 'approched',  value: 'Approched'},
          {key: 'prospect',  value: 'Prospect'},
          {key: 'pitched',  value: 'Pitched'},
        ],
        required: true
      }),

      new TagField({
          key: 'tags',
          label: 'TAGS',
          order: 6,
          url: 'core/advertiser/?fields=id,name&',
          value: [{name: 'Flipkart', id: 86}, {name: 'Tamil', id: 80}],
          // required: true
      })
    ];

    return questions.sort((a, b) => a.order - b.order);
  }

}
