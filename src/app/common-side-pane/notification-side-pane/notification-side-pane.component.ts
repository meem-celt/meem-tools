import { ChangeDetectorRef, Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { Subscription } from 'rxjs';
import { NotificationValidator } from 'src/app/notification-module/notification-validator';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { NotificationService } from 'src/app/_services/notification.service';

@Component({
  selector: 'app-notification-side-pane',
  templateUrl: './notification-side-pane.component.html'
})
export class NotificationSidePaneComponent implements OnInit, OnDestroy {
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
  styleCSS = {};
  dropDownItems = {};
  actionDropDownItems = {};
  currentTabMeta;
  externalData = {};
  dataShareSubscription: Subscription;
  constructor(private service: ApiService,
    private notificationService: NotificationService,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef) {
      this.dataShare.getNotificationAction().subscribe(res => {
        if(res?.['IsDNDEnabled']) {
          this.setDropDownItems(this.currentTabMeta);
        }
      });

    this.dataShareSubscription = this.dataShare.getDialogForm().subscribe(form => {
      if (form?.['controls']?.['value'] && this.dataShareSubscription) {
        NotificationValidator.setCustomValidatorForDND(form);
      }
    });
  }

  ngOnInit(): void {
    this.getTabsConfig();
  }

  setDropDownItems(meta) {
    if(meta) {
      const dropdownData = async () => this.notificationService.setDropDownData(meta, 'dropDownItemSidePane');
      dropdownData().then(res => {
        this.externalData = res;
        this.dropDownItems = res['dropDownData'];
        this.styleCSS['subDropdownLeft'] = res['isPauseNotification'] || res['isDNDNotification'] ? '-245px !important' : '-140px !important';
      });
    }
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
        this.actionDropDownItems = res[0].meta?.['actionDropDownItems']?.['dropDownItemSidePane'] ? res[0].meta['actionDropDownItems']['dropDownItemSidePane'] : {};
        this.setDropDownItems(res[0].meta);
        this.cdr.detectChanges();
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
      this.notificationService.actionOnDropdownSelect($event);
    }
  }

  closeNav() {
    this.closePane.emit(true);
  }

  ngOnDestroy() {
     if(this.dataShareSubscription) { this.dataShareSubscription.unsubscribe(); }
  }
}
