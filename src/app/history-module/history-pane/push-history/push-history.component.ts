import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output, SimpleChange, SimpleChanges } from '@angular/core';
@Component({
  selector: 'app-push-history',
  templateUrl: './push-history.component.html'
})
export class PushHistoryComponent implements OnInit {
  @Input() isShowDetailData: Boolean;
  @Input() currentHistoryTab: any;
  @Input() detailsData: any;
  @Output() public switchTocontextualHistoryEvent = new EventEmitter<{}>();
  @Output() public switchToErrorLogEvent = new EventEmitter<{}>();
  historyID;
  historyName;
  historyType;
  debugLogData = {};
  constructor() { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {

    if (changes && changes.detailsData && changes.detailsData.currentValue && changes.detailsData.currentValue !== '') {
      this.historyID = changes.detailsData.currentValue['id'];
      this.historyName = changes.detailsData.currentValue['name'];
      this.historyType = changes.detailsData.currentValue['type'];
      this.historyType = this.historyType === 'Order' ? 'campaign' : this.historyType;
    }
  }

  goToContextualHistoryTab(event) {
    if (event && event['isOpened']) {
      this.currentHistoryTab = 'contextualHistoryTab';
      this.historyID = event['id'];
      this.historyName = event['name'];
      this.historyType = event['type'] === 'Order' ? 'campaign' : event['type'];
      this.switchTocontextualHistoryEvent.emit({ 'isShowDetailsData': true, 'name': event['name'], 'type': event['type'], 'id': event['id'] });
    }
  }

  goToDebugLogTab(event) {
    if (event && event['isOpened']) {
      this.currentHistoryTab = 'debugLogTab';
      this.historyID = event['id'];
      this.historyName = event['name'];
      this.historyType = event['type'] === 'Order' ? 'campaign' : event['type'];
      this.debugLogData = event['debugLogData'];
      this.switchToErrorLogEvent.emit({ 'isShowErrorLogData': true, 'name': event['name'], 'type': event['type'], 'id': event['id'] });
    }
  }
}
