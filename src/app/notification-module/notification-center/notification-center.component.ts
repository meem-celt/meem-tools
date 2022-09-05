import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { NotificationService } from 'src/app/_services/notification.service';
import { NotificationValidator } from '../notification.validator';

@Component({
  selector: 'app-notification-center',
  templateUrl: './notification-center.component.html',
  styleUrls: ['./notification-center.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class NotificationCenterComponent implements OnInit, OnDestroy {
  title = 'Notification Center';
  tabs = [];
  count = [];
  ui_element = DatatableConfig.NOTIFICATIONSPANE;
  currentTab;
  clickThroughUrlConfigs = {};
  searchText: string = "";
  isShowUnread = false;
  showPauseNotification = false;
  styleCSS = { "left": "25px !important", 'subDropdownRight': '245px !important' };
  dropDownItems = {};
  actionDropDownItems = {};
  currentTabMeta;
  externalData = {};
  private subject: Subject<any> = new Subject();
  dataShareSubscription: Subscription;

  constructor(private dataShare: DataShareService,
    private router: Router,
    private breadcrumbService: BreadcrumbService,
    private notificationService: NotificationService,
    private service: ApiService) {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
    });
    this.dataShare.getNotificationAction().subscribe(res => {
      if (res?.['IsDNDEnabled']) {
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
    this.dataShare.setStickyHeaderTitle({ 'page': 'notificationCenter', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({ type: this.title, label: this.title, url: this.router.url });
    document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%,#181A27,#181A27)';
    this.getTabsConfig();
  }

  setDropDownItems(meta) {
    if (meta) {
      const dropdownData = async () => this.notificationService.setDropDownData(meta, 'dropDownItemCenterTab');
      dropdownData().then(res => {
        this.externalData = res;
        this.dropDownItems = res['dropDownData'];
      });
    }
  }

  getTabsConfig() {
    this.service.getTabConfiguration(this.ui_element).subscribe(res => {
      if (res) {
        this.currentTabMeta = res[0]?.meta ? res[0].meta : {};
        const data = this.notificationService.setTabsData(res, this.tabs, this.currentTab, this.clickThroughUrlConfigs, this.count);
        this.tabs = data['tabs'];
        this.currentTab = data['currentTab'];
        this.clickThroughUrlConfigs = data['clickThroughUrlConfigs'];
        this.count = data['count'];
        this.actionDropDownItems = res[0].meta?.['actionDropDownItems']?.['dropDownItemCenterTab'] ? res[0].meta['actionDropDownItems']['dropDownItemCenterTab'] : {};
        this.setDropDownItems(res[0].meta);
      }
    });
  }

  onKeyUp(searchTextValue: string) {
    this.subject.next(searchTextValue);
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

  get placeholder() {
    return this.currentTab?.meta?.placeholder ? this.currentTab.meta.placeholder : 'Search for leads, line items, goals, campaigns';
  }

  ngOnDestroy() {
    if (this.dataShareSubscription) { this.dataShareSubscription.unsubscribe(); }
  }
}
