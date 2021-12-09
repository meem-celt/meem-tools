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
  @Input() detailsData: any;
  @Output() public switchTocontextualHistoryEvent = new EventEmitter<{}>();
  @Output() public switchToErrorLogEvent = new EventEmitter<{}>();
  isGlobalHistoryTab = true;
  isContextualHistoryTab = false;
  isDebugLogTab = false;
  historyID;
  historyName;
  historyType;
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
     if(changes && changes.detailsData && changes.detailsData.currentValue && changes.detailsData.currentValue !== '') {
          this.historyID = changes.detailsData.currentValue['id'];
          this.historyName = changes.detailsData.currentValue['name'];
          this.historyType = changes.detailsData.currentValue['type'];
          this.historyType = this.historyType === 'Order' ? 'campaign' :this.historyType;
     }
  }

  goToContextualHistoryTab(event) {
    if (event && event['isOpened']) {
      this.isGlobalHistoryTab = this.isDebugLogTab = false;
      this.isContextualHistoryTab = true;
      this.historyID = event['id'];
      this.historyName = event['name'];
      this.historyType = event['type'] === 'Order' ? 'campaign' : event['type'];
      this.switchTocontextualHistoryEvent.emit({ 'isShowDetailsData': true, 'name': event['name'], 'type' : event['type'], 'id' : event['id'] });
    }
  }

  goToDebugLogTab(event) {
    if (event && event['isOpened']) {
      this.isGlobalHistoryTab = this.isContextualHistoryTab = false;
      this.isDebugLogTab = true;
      this.historyID = event['id'];
      this.historyName = event['name'];
      this.historyType = event['type'] === 'Order' ? 'campaign' : event['type'];
      this.debugLogData = event['debugLogData'];
      this.switchToErrorLogEvent.emit({ 'isShowErrorLogData': true, 'name': event['name'], 'type' : event['type'], 'id' : event['id'] });
    }
  }
}