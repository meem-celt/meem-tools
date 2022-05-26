import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-notification-side-pane',
  templateUrl: './notification-side-pane.component.html',
  styleUrls: ['./notification-side-pane.component.scss']
})
export class NotificationSidePaneComponent implements OnInit {
  loaded = false;
  heading = "Notifications";
  @Output() public closePane = new EventEmitter<boolean>();
  tabs = [];
  count = [];
  ui_element = DatatableConfig.NOTIFICATIONSPANE;
  currentTab;
  clickThroughUrlConfigs = {};
  constructor(private service: ApiService) {
  }

  ngOnInit(): void {
    this.loaded = true;
    this.getTabsConfig();

  }

  getTabsConfig() {
    this.service.getTabConfiguration(this.ui_element).subscribe(res => {
      if (res?.[0]) {
        this.tabs = res[0]?.tab ? res[0].tab.filter(el => el.displayName) : [];
        if (this.tabs.length > 0) {
          this.currentTab = this.tabs[0];
          for (let i = 0; i <= 4; i++) {
            this.tabs.push(this.tabs[i])
          }
          this.count = (new Array(this.tabs.length).fill(0));
        }
        this.clickThroughUrlConfigs = res[0].meta?.['clickThroughUrl'] ? res[0].meta['clickThroughUrl'] : {};
        this.count = [3, 7, 68, 9, 8, 9]
      }
    });
  }

  getCurrentTab($event) {
    if (!isNaN($event)) {
      this.currentTab = this.tabs[$event];
    }
  }

  setNotificationFilter($event) {

  }

  closeNav() {
    this.closePane.emit(true);
  }
}
