import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output, SimpleChange, SimpleChanges } from '@angular/core';
@Component({
  selector: 'app-push-history',
  templateUrl: './push-history.component.html'
})
export class PushHistoryComponent implements OnInit {
  @Input() isShowDetailData: Boolean;
  @Input() currentHistoryTab: any;
  @Input() detailsData: any;
  @Input() disablePane: boolean;
  @Output() public switchTocontextualHistoryEvent = new EventEmitter<{}>();
  @Output() public stepBack = new EventEmitter<{}>();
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
      this.historyData['data'] = changes.detailsData.currentValue['data']?changes.detailsData.currentValue['data']:'';
      this.historyData['campaign'] = changes.detailsData.currentValue['campaign'] ? changes.detailsData.currentValue['campaign'] : '';
      this.historyData['proposal'] = changes.detailsData.currentValue['proposal'] ? changes.detailsData.currentValue['proposal'] : '';
      this.historyData['disablePane'] = this.disablePane;
    }
  }

  goToContextualHistoryTab(event: any) {
    if (event && event['isOpened']) {
      this.currentHistoryTab = 'contextualHistoryTab';
      this.historyData['id'] = event['id'];
      this.historyData['name'] = event['name'];
      this.historyData['type'] = event['type'] === 'Order' ? 'campaign' : event['type'];
      this.switchTocontextualHistoryEvent.emit({ 'tab': 'pushHistoryDetail', 'globalName': event['globalName'], 'isShowDetailsData': true, 'name': event['name'], 'type': event['type'], 'id': event['id'], 'data': event['data'] });
    }
  }

  goToDebugLogTab(event) {
    if (event && event['isOpened']) {
      this.currentHistoryTab = 'debugLogTab';
      this.historyData['id'] = event['id'];
      this.historyData['name'] = event['name'];
      this.historyData['type'] = event['type'] === 'Order' ? 'campaign' : event['type'];
      this.historyData['data'] = event['data'] ? event['data'] : '';
      this.debugLogData = event['debugLogData'];
      this.switchToErrorLogEvent.emit({ 'isShowErrorLogData': true,'name': event['name'], 'type': event['type'], 'id': event['id'],'data':event['data']?event['data']:'' });
    }
  }
}
