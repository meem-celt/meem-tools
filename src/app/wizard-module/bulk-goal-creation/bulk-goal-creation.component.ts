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

  constructor() { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.submit && changes.submit.currentValue !== changes.submit.previousValue) {
      this.valueUpdated.emit(true);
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
  
  getDataAdserver() {
    return this.data[this.lineItemSelected] ? this.data[this.lineItemSelected]['goals']['dfp'][0] : '';
  } 

  updateStorage(event) {
    let data = JSON.parse(sessionStorage.getItem("wizard"));
    data[this.tabID][this.lineItemSelected]['goals']['dfp'][0] = this.getDataAdserver();
    sessionStorage.setItem("wizard", JSON.stringify(data));
  }
}
