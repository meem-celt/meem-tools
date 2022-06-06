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
  isShowUnread = false;
  toggleButtonCSS = {
    "switch_width" : "40px",
    "switch_height" : "20px",
    "slider_width" : "12px",
    "slider_height" : "12px"
  }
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
          this.count = (new Array(this.tabs.length).fill(0));
        }
        this.clickThroughUrlConfigs = res[0].meta?.['clickThroughUrl'] ? res[0].meta['clickThroughUrl'] : {};
        this.count = [];
      }
    });
  }

  getCurrentTab($event) {
    if (!isNaN($event)) {
      this.currentTab = this.tabs[$event];
    }
  }

  closeNav() {
    this.closePane.emit(true);
  }
}
