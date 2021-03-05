import { Component, OnInit, Output, EventEmitter, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'wizard-bulk-goal-creation',
  templateUrl: './bulk-goal-creation.component.html',
  styleUrls: ['./bulk-goal-creation.component.scss']
})
export class BulkGoalCreationComponent implements OnChanges {
  @Output() public valueUpdated = new EventEmitter<boolean>();
  @Input() submit: number;
  @Input() tabID: number;
  data: any = [];
  lineItemSelected = 0;
  swapLineItemSelected;
  lineItemChanged = 0;

  adServer = undefined;
  selectedGoalIndex = undefined;

  constructor() { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.submit && changes.submit.currentValue !== changes.submit.previousValue && !changes.submit.firstChange) {
      this.update();
    }
    if (changes.tabID && changes.tabID.currentValue) {
      this.loadData();
    }
  }

  loadData() {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    if (data && data.hasOwnProperty("steps") && data["steps"].includes(this.tabID)) {
      this.data = data[this.tabID];
    }
  }

  update() {
    if (this.adServer == undefined && this.selectedGoalIndex == undefined) {
      this.updateStorage(true);
    } else {
      this.adServer = null;
      this.selectedGoalIndex = null;
    }
  }

  updateGoalSelected(event) {
    this.adServer = event['adserver'];
    this.selectedGoalIndex = event['index'];
  }

  updateStorage(event) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    data[this.tabID] = this.data;
    sessionStorage.setItem("wizard", JSON.stringify(data));
    if (this.swapLineItemSelected >= 0 && (this.lineItemSelected !== this.swapLineItemSelected)) {
      this.updateGoalSelected({'adserver': undefined, 'index': undefined});
      this.lineItemSelected = this.swapLineItemSelected;
    }
    this.valueUpdated.emit(true);
  }

  lineItemSelection($event) {
    this.updateGoalSelected({'adserver': undefined, 'index': undefined});
    this.lineItemChanged += 1;
    this.swapLineItemSelected = $event;
  }
}
