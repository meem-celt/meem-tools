import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';

@Component({
  selector: 'app-debug-log-meassage',
  templateUrl: './debug-log-meassage.component.html',
  styleUrls: ['./debug-log-meassage.component.scss']
})
export class DebugLogMeassageComponent implements OnInit {
  @Input() debugLogData :any;
  @Input() historyID: any;
  @Input() historyName: string;
  @Output() public contextualHistoryEvent = new EventEmitter<{}>();
  constructor() { }

  ngOnInit(): void {
    if(this.debugLogData) {
      ReconReportsTimeConversion.getTimeDifference(this.debugLogData, this.debugLogData['modified_date']);
    }
  }

  goToContextualTab() {
    this.contextualHistoryEvent.emit({ 'isOpened': 'true', 'id': this.historyID, 'name': this.historyName });
  }

}
