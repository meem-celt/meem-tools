import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DataShareService } from '../../_services/dataShare.service';


import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { DropdownField } from 'src/app/shared-module/custom-forms/fields/dropdown-field';
import { TextboxField } from 'src/app/shared-module/custom-forms/fields/textbox-field';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { DatePickerRangeField } from 'src/app/shared-module/custom-forms/fields/datepicker-range-field';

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

      new DropdownField({
        key: 'advertiser',
        label: 'ADVERTISER',
        order: 3,
        placeHolder: 'Select advertiser',
        // value: 'solid',
        url: 'core/advertiser/?fields=id,name&',
        required: true
      }),

      new TextboxField({
        key: 'lead_name',
        label: 'LEAD NAME',
        order: 1,
        placeHolder: 'Enter lead name',
        value: 'sachin'
      }),

      new TextboxField({
        key: 'sale_person',
        label: 'SALES PERSON',
        type: 'text',
        order: 2,
        placeHolder: 'Select sales person'
      }),
      
      new DatePickerRangeField({
        key: 'date_range',
        label: 'DATE RANGE',
        type: 'text',
        order: 4,
        placeHolder: '',
        // required: true,

        value: null
      })
    ];

    return questions.sort((a, b) => a.order - b.order);
  }

}
