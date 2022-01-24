import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output, SimpleChange, SimpleChanges } from '@angular/core';
@Component({
  selector: 'app-push-history',
  templateUrl: './push-history.component.html'
})
export class PushHistoryComponent implements OnInit {
  @Input() isShowDetailData: Boolean;
  @Input() currentHistoryTab: any;
  @Input() detailsData: any;
  @Input() fromHistoryGlobal: boolean;
  @Output() public switchTocontextualHistoryEvent = new EventEmitter<{}>();
  @Output() public switchToErrorLogEvent = new EventEmitter<{}>();
  historyData = {};
  debugLogData = {};
  constructor() { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {

    if (changes && changes.detailsData && changes.detailsData.currentValue && changes.detailsData.currentValue !== '') {
      this.historyData['id'] = changes.detailsData.currentValue['id'];
      this.historyData['name'] = changes.detailsData.currentValue['name'];
      this.historyData['type'] = changes.detailsData.currentValue['type'];
      this.historyData['type'] = this.historyData['type'] === 'Order' ? 'campaign' : this.historyData['type'];
      if (changes.detailsData.currentValue.hasOwnProperty('disablePane')) {
          this.historyData['disablePane'] = changes.detailsData.currentValue['disablePane'];
      } else {
        if (this.fromHistoryGlobal) {
          this.historyData['disablePane'] = true;
        } else {
          this.historyData['disablePane'] = false;
        }
      }
    }
  }

  goToContextualHistoryTab(event) {
    if (event && event['isOpened']) {
      this.currentHistoryTab = 'contextualHistoryTab';
      this.historyData['id'] = event['id'];
      this.historyData['name'] = event['name'];
      this.historyData['type'] = event['type'] === 'Order' ? 'campaign' : event['type'];
      this.switchTocontextualHistoryEvent.emit({ 'tab': 'pushHistoryDetail', 'globalName': event['globalName'], 'isShowDetailsData': true, 'name': event['name'], 'type': event['type'], 'id': event['id'], 'disbalePane': !this.fromHistoryGlobal });
    }
  }

  goToDebugLogTab(event) {
    if (event && event['isOpened']) {
      this.currentHistoryTab = 'debugLogTab';
      this.historyData['id'] = event['id'];
      this.historyData['name'] = event['name'];
      this.historyData['type'] = event['type'] === 'Order' ? 'campaign' : event['type'];
      this.debugLogData = event['debugLogData'];
      this.switchToErrorLogEvent.emit({ 'isShowErrorLogData': true,'name': event['name'], 'type': event['type'], 'id': event['id'],'disbalePane': true });
    }
  }
}
