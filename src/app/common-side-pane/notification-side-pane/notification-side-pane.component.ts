import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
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
  styleCSS = {"top" : "25px","left" : "-175px", "subDropdownLeft" : "-140px"};
  dropDownItems = {};
  currentTabMeta;
  constructor(private service: ApiService,
    private notificationService: NotificationService,
    private dataShare: DataShareService) {
  }

  ngOnInit(): void {
    this.getTabsConfig();
  }

  setDropDownItems(meta) {
    const dropdownData = async () => this.notificationService.setDropDownData(meta, 'dropDownItemSidePane', 'dropDownItemSidePaneForPauseNotification');
    dropdownData().then(res => {
      this.dropDownItems = res['dropDownData'];
      this.styleCSS['subDropdownLeft'] = res['isPauseNotification'] ? '-200px' : '-140px';
    });
  }

  getTabsConfig() {
    this.service.getTabConfiguration(this.ui_element).subscribe(res => {
      if (res && res[0]) {
        this.loaded = true;
        this.currentTabMeta = res[0]?.meta ? res[0].meta : {};
        const data = this.notificationService.setTabsData(res, this.tabs, this.currentTab, this.clickThroughUrlConfigs, this.count);
        this.tabs = data['tabs'];
        this.currentTab = data['currentTab'];
        this.clickThroughUrlConfigs = data['clickThroughUrlConfigs'];
        this.count = data['count'];
        this.setDropDownItems(res[0].meta);
      }
    });
  }

  getCurrentTab($event) {
    if (!isNaN($event)) {
      this.currentTab = this.tabs[$event];
    }
  }

  onDropdownSelect($event) {
    if ($event) {
      const dropDownAction = async () => this.notificationService.actionOnDropdownSelect($event);
      dropDownAction().then(res => {
         if(Boolean(res)) {
          this.setDropDownItems(this.currentTabMeta);
          this.dataShare.setPauseNotification(true);
         }
      });
    }
  }

  closeNav() {
    this.closePane.emit(true);
  }
}
