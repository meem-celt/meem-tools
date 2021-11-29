import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output, SimpleChange, SimpleChanges } from '@angular/core';
@Component({
  selector: 'app-push-history',
  templateUrl: './push-history.component.html',
  styleUrls: ['./push-history.component.scss']
})
export class PushHistoryComponent implements OnInit {
  @Input() isShowDetailData: Boolean;
  @Input() isSwitchTocontextualTab: Boolean;
  @Input() isSwitchToDebugLogTab: Boolean;
  @Input() currentHistoryTab: any;
  @Output() public switchTocontextualHistoryEvent = new EventEmitter<{}>();
  @Output() public switchToErrorLogEvent = new EventEmitter<{}>();
  isGlobalHistoryTab = true;
  isContextualHistoryTab = false;
  isDebugLogTab = false;
  historyID;
  historyName;
  debugLogData = {};
  constructor() { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.currentHistoryTab && changes.currentHistoryTab.currentValue) {
      switch (changes.currentHistoryTab.currentValue) {
        case ('globalHistoryTab'):
          this.isGlobalHistoryTab = true;
          this.isContextualHistoryTab = this.isDebugLogTab = false;
          break;
        case ('contextualHistoryTab'):
          this.isContextualHistoryTab = true;
          this.isGlobalHistoryTab = this.isDebugLogTab = false;
          break;
        case ('debugLogTab'):
          this.isDebugLogTab = true;
          this.isContextualHistoryTab = this.isGlobalHistoryTab = false;
          break;
      }
    }
  }

  goToContextualHistoryTab(event) {
    if (event && event['isOpened']) {
      this.isGlobalHistoryTab = this.isDebugLogTab = false;
      this.isContextualHistoryTab = true;
      this.historyID = event['id'];
      this.historyName = event['name'];
      this.switchTocontextualHistoryEvent.emit({ 'isShowDetailsData': true, 'name': event['name'] });
    }
  }

  goToDebugLogTab(event) {
    if (event && event['isOpened']) {
      this.isGlobalHistoryTab = this.isContextualHistoryTab = false;
      this.isDebugLogTab = true;
      this.historyID = event['id'];
      this.historyName = event['name'];
      this.debugLogData = event['debugLogData'];
      this.switchToErrorLogEvent.emit({ 'isShowErrorLogData': true, 'name': event['name'] });
    }
  }
}