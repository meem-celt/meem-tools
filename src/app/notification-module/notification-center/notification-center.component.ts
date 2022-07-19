import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { NotificationService } from 'src/app/_services/notification.service';

@Component({
  selector: 'app-notification-center',
  templateUrl: './notification-center.component.html',
  styleUrls: ['./notification-center.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class NotificationCenterComponent implements OnInit {
  title = 'Notification Center';
  tabs = [];
  count = [];
  ui_element = DatatableConfig.NOTIFICATIONSPANE;
  currentTab;
  clickThroughUrlConfigs = {};
  searchText: string = "";
  isShowUnread = false;
  showPauseNotification = false;
  styleCSS = { "top": "-160px", "left": "25px" };
  dropDownItems = {};
  currentTabMeta;
  private subject: Subject<any> = new Subject();

  constructor(private dataShare: DataShareService,
    private router: Router,
    private breadcrumbService: BreadcrumbService,
    private notificationService: NotificationService,
    private service: ApiService) {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
    });
  }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'notificationCenter', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({ type: this.title, label: this.title, url: this.router.url });
    document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%,#181A27,#181A27)';
    this.getTabsConfig();
  }

  setDropDownItems(meta) {
    const dropdownData = async () => this.notificationService.setDropDownData(meta, 'dropDownItemCenterTab', 'dropDownItemCenterTabForPauseNotification');
    dropdownData().then(res => {
      this.dropDownItems = res['dropDownData'];
      this.styleCSS['top'] = res['isPauseNotification'] ? '-110px' : '-160px';
    });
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
      const dropDownAction = async () => this.notificationService.actionOnDropdownSelect($event);
      dropDownAction().then(res => {
        console.log(res)
         if(Boolean(res)) {
          this.setDropDownItems(this.currentTabMeta);
          this.dataShare.setPauseNotification(true);
         }
      });
    }
  }

  get placeholder() {
    return this.currentTab?.meta?.placeholder ? this.currentTab.meta.placeholder : 'Search for leads, line items, goals, campaigns';
  }

}
