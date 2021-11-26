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
    if (changes.isSwitchTocontextualTab && changes.isSwitchTocontextualTab.currentValue) {
      this.isContextualHistoryTab = changes.isSwitchTocontextualTab.currentValue;
      this.isGlobalHistoryTab = this.isDebugLogTab = !changes.isSwitchTocontextualTab.currentValue;
    } else {
      if(!changes.isSwitchToDebugLogTab) {
        this.isGlobalHistoryTab = !changes.isSwitchTocontextualTab.currentValue;
        this.isContextualHistoryTab = this.isDebugLogTab = changes.isSwitchTocontextualTab.currentValue;
      }
    }

    if (changes.isSwitchToDebugLogTab && changes.isSwitchToDebugLogTab.currentValue) {
      this.isDebugLogTab = changes.isSwitchToDebugLogTab.currentValue;
      this.isGlobalHistoryTab = this.isContextualHistoryTab = !changes.isSwitchToDebugLogTab.currentValue;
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