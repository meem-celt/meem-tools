import { Component, OnInit, Output, EventEmitter, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'wizard-bulk-goal-creation',
  templateUrl: './bulk-goal-creation.component.html',
  styleUrls: ['./bulk-goal-creation.component.scss']
})
export class BulkGoalCreationComponent implements OnChanges {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Input() submit: number;

  constructor() { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.submit && changes.submit.currentValue !== changes.submit.previousValue) {
      this.valueUpdated.emit(true);
    }
  }

}
