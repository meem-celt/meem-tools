import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output, SimpleChange, SimpleChanges } from '@angular/core';
@Component({
  selector: 'app-push-history',
  templateUrl: './push-history.component.html',
  styleUrls: ['./push-history.component.scss']
})
export class PushHistoryComponent implements OnInit {
  @Input() isShowDetailData: Boolean;
  @Input() isSwitchTocontextualTab:Boolean;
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
    if (changes.isShowDetailData) {      
      if(changes.isShowDetailData.currentValue) {
        this.isContextualHistoryTab= changes.isShowDetailData.currentValue;
        this.isGlobalHistoryTab  = this.isDebugLogTab = !changes.isShowDetailData.currentValue;
      } else {
        this.isGlobalHistoryTab = !changes.isShowDetailData.currentValue;
        this.isContextualHistoryTab = this.isDebugLogTab = changes.isShowDetailData.currentValue;
      }
    }
    if (changes.isSwitchTocontextualTab) {
      this.isContextualHistoryTab = changes.isSwitchTocontextualTab.currentValue;
      this.isGlobalHistoryTab  = this.isDebugLogTab = !changes.isSwitchTocontextualTab.currentValue;
    }
  }

  goToContextualHistoryTab(event) {
    if (event && event['isOpened']) {
      this.isGlobalHistoryTab = this.isDebugLogTab = false;
      this.isContextualHistoryTab = true;
      this.historyID = event['id'];
      this.historyName= event['name'];
      this.switchTocontextualHistoryEvent.emit({ 'isShowDetailsData': true, 'name': event['name'] });
    }
  }

  goToDebugLogTab(event) {
    if (event && event['isOpened']) {
      this.isGlobalHistoryTab = this.isContextualHistoryTab = false;
      this.isDebugLogTab = true;
      this.historyID = event['id'];
      this.historyName= event['name'];
      this.debugLogData = event['debugLogData'];
      this.switchToErrorLogEvent.emit({ 'isShowErrorLogData': true, 'name': event['name'] });
    }
  }
}