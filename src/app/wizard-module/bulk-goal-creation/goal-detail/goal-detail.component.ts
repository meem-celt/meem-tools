import { AfterViewInit, Component, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'wizard-goal-detail',
  templateUrl: './goal-detail.component.html',
  styleUrls: ['./goal-detail.component.scss']
})
export class GoalDetailComponent {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Input() goalData: any = {};
  tab = 1;
  form: FormGroup;
  submit = 0;
  formName = "bulkUploadPerGoalBasicDetail";

  constructor() { }

  submitForm(event) {
    Object.assign(this.goalData, event);
    this.tab = this.submit;
    this.valueUpdated.emit(true);
  }

  showData(index) {
    this.submit = index;
    console.log(this.goalData);
  }
}
