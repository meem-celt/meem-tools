import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-push-history',
  templateUrl: './push-history.component.html',
  styleUrls: ['./push-history.component.scss']
})
export class PushHistoryComponent implements OnInit {
  isGlobalHistoryTab = true;
  isContextualHistoryTab = false;
  historyID;
  historyName;
  @Output() public switchTocontextualHistoryEvent = new EventEmitter<{}>();
  constructor() { }

  ngOnInit(): void {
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
