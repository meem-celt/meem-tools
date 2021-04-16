import { AfterViewInit, Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'wizard-goal-status',
  templateUrl: './goal-status.component.html',
  styleUrls: ['./goal-status.component.scss'],
  host:{
    class: 'mr-2 mt-2'
  }
})
export class GoalStatusComponent implements OnChanges {
  @Input() status;

  constructor() { }

  ngOnChanges(changes: SimpleChanges) {
    this.status = changes.status.currentValue;
  }

  get goalStatus() {
    return this.status['formValidationStatus'] ? this.status['formValidationStatus'].toString().toLowerCase() : this.status['formValidationStatus'];
  }
}
