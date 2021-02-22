import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'wizard-goal-detail',
  templateUrl: './goal-detail.component.html',
  styleUrls: ['./goal-detail.component.scss']
})
export class GoalDetailComponent implements OnInit {
  @Input() goalData: any = {};
  tab = 1;
  form: FormGroup;
  submit = 0;
  formName = "bulkUploadPerGoalBasicDetail";

  constructor() { }

  ngOnInit(): void {
  }

  onFormLoad(event) {
    console.log(event);
  }

  submitForm(event) {
    console.log(event);
  }
}
