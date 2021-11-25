import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output, SimpleChange, SimpleChanges } from '@angular/core';
@Component({
  selector: 'app-push-history',
  templateUrl: './push-history.component.html',
  styleUrls: ['./push-history.component.scss']
})
export class PushHistoryComponent implements OnInit {
  @Input() isShowDetailData: Boolean;
  @Output() public switchTocontextualHistoryEvent = new EventEmitter<{}>();
  isGlobalHistoryTab = true;
  isContextualHistoryTab = false;
  historyID;
  historyName;
  constructor() { }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.isShowDetailData) {
      this.isGlobalHistoryTab = !changes.isShowDetailData.currentValue;
      this.isContextualHistoryTab = changes.isShowDetailData.currentValue;
    }
  }

  goToContextualHistoryTab(event) {
    if (event && event['isOpened']) {
      this.isGlobalHistoryTab = false;
      this.isContextualHistoryTab = true;
      this.historyID = event['id'];
      this.historyName= event['name'];
      this.switchTocontextualHistoryEvent.emit({ 'isShowDetailsData': 'true', 'name': event['name'] });
    }
  }
}