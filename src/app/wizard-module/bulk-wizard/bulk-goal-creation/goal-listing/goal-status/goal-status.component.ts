import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'wizard-goal-status',
  templateUrl: './goal-status.component.html',
  host:{
    class: 'mr-2 mt-2'
  }
})
export class GoalStatusComponent implements OnChanges {
  @Input() status;

  ngOnChanges(changes: SimpleChanges) {
    this.status = changes.status.currentValue;
  }

  get goalStatus() {
    let status;
    if (Array.isArray(this.status['formValidationStatus'])) {
      status = this.status['formValidationStatus'].includes(false) ? false : true;
    } else {
      status = this.status['formValidationStatus'] ? true : false;
    }
    return status;
  }
}
