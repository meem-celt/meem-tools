import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { NotificationService } from 'src/app/_services/notification.service';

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
  showPauseNotification = false;
  styleCSS = {"top" : "25","left" : "-175"};
  drodDownItems = [
      {
        "name" : "Pause Notifications",
        "type" : "api",
        "subOptions" : [
          {
            "name" : "1 hour",
            "type" : "api"
          },
          {
            "name" : "2 hours",
            "type" : "api",
            "subOptions" : [
              {
                "name" : "1 hour",
                "type" : "api"
              },
              {
                "name" : "2 hours",
                "type" : "api"
              }
            ]
          },
          {
            "name" : "Untill Tomorrow",
            "type" : "api"
          },
          {
            "name" : "Custom"
          }
        ]
      },
      {
        "name" : "Open Notifications Center",
        "type" : "api"
      },
      {
        "name" : "Customize Notification",
        "type" : "api"
      },
  ]
  constructor(private service: ApiService,
    private notificationService: NotificationService) {
  }

  ngOnInit(): void {
    this.getTabsConfig();
  }

  getTabsConfig() {
    this.service.getTabConfiguration(this.ui_element).subscribe(res => {
      if (res && res[0]) {
          this.loaded = true;
          const data = this.notificationService.setTabsData(res, this.tabs, this.currentTab, this.clickThroughUrlConfigs, this.count);
          this.tabs = data['tabs'];
          this.currentTab = data['currentTab'];
          this.clickThroughUrlConfigs = data['clickThroughUrlConfigs'];
          this.count = data['count'];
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
