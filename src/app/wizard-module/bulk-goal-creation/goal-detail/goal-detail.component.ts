import { AfterViewInit, Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'wizard-goal-detail',
  templateUrl: './goal-detail.component.html',
  styleUrls: ['./goal-detail.component.scss']
})
export class GoalDetailComponent implements OnChanges {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Input() adserverSelection: string;
  @Input() goalIndex: number;
  @Input() data;
  goalSelection: {adserver: string, goalIndex: number} = {adserver: null, goalIndex: null};
  goalData: any = {};
  tab = 1;
  swapTab = 1;
  tabChanged = false;
  form: FormGroup;
  submit = 0;
  formName = "bulkUploadPerGoalBasicDetail";
  hide = false;

  constructor() { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue > 0) {
      this.data = changes.data.currentValue;
    }
    if (this.goalSelection.adserver === null && this.goalSelection.goalIndex === null) {
      this.goalSelection.adserver = this.adserverSelection;
      this.goalSelection.goalIndex = this.goalIndex;
      this.hide = true;
      setTimeout(() => {
        this.hide = false;
      }, 500);
    } else {
      if (!this.tabChanged && (this.goalIndex !== this.goalSelection.goalIndex 
                    || this.adserverSelection !== this.goalSelection.adserver)) {
                      console.log("changes")
        this.submit += 1;
      }
    }
  }
  
  submitForm(event) {

    Object.assign(this.getDataAdserver(), event);
    this.tab = this.swapTab;
    // this.valueUpdated.emit(true);
    this.hide = true;

    this.goalSelection.adserver = this.adserverSelection;
    this.goalSelection.goalIndex = this.goalIndex;
    setTimeout(() => {
      this.hide = false;
      this.tabChanged = false;
    }, 500);
  }

  showData(index) {
    this.tabChanged = true;
    this.swapTab = index;
    this.submit += 1;

  }

  getDataAdserver() {
    return this.data['goals'][this.goalSelection.adserver][this.goalSelection.goalIndex];
  }
}
