import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-debug-log-message',
  templateUrl: './debug-log-message.component.html',
  styleUrls: ['./debug-log-message.component.scss']
})
export class DebugLogMessageComponent implements OnInit {
  @Input() debugLogData: any;
  @Input() historyID: any;
  @Input() detailsData: any;
  @Input() data: any;
  @Input() historyName: string;
  @Input() historyType: string;
  @Output() public contextualHistoryEvent = new EventEmitter<{}>();
  constructor() { }

  ngOnInit(): void { }

  goToContextualTab() {
    this.contextualHistoryEvent.emit({ 'isOpened': 'true', 'id': this.historyID, 'name': this.historyName, 'type': this.historyType, 'disablePane': false, 'data':this.data });
  }
  ngAfterViewInit(){
  }
}

