import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-debug-log-meassage',
  templateUrl: './debug-log-meassage.component.html',
  styleUrls: ['./debug-log-meassage.component.scss']
})
export class DebugLogMeassageComponent implements OnInit {
  @Input() debugLogData: any;
  @Input() historyID: any;
  @Input() historyName: string;
  @Input() historyType: string;
  @Output() public contextualHistoryEvent = new EventEmitter<{}>();
  constructor() { }

  ngOnInit(): void { }

  goToContextualTab() {
    this.contextualHistoryEvent.emit({ 'isOpened': 'true', 'id': this.historyID, 'name': this.historyName, 'type': this.historyType });
  }

}

