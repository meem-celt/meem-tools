import { ChangeDetectorRef, Component, HostListener, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { Subject } from 'rxjs';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { debounceTime } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { NotificationService } from 'src/app/_services/notification.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-notification-details',
  templateUrl: './notification-details.component.html',
  styleUrls: ['./notification-details.component.scss']
})
export class NotificationDetailsComponent implements OnInit, OnChanges {
  @Input() tab;
  @Input() clickThroughUrlConfigs: {};
  @Input() isShowUnread: false;
  @Input() searchText: string = "";
  @Input() isNotificationCenter: false;
  @Input() actionDropDownItems: {};
  @Input() configMeta: {};
  notificationDetailDataFetch = false;
  private subject: Subject<any> = new Subject();
  scrollLoader = false;
  showActionButton = {};
  params = {};
  notificationsData = [];
  startHistory = 0;
  placeholder = '';
  tabUrl;
  isMarkASReadDisabled = true;
  toggleButtonCSS = {
    "switch_width" : "40px",
    "switch_height" : "20px",
    "slider_width" : "12px",
    "slider_height" : "12px"
  }
  actionDropDownStyleCSS = {};
  isCloseDropdown = false;
  constructor(private dataShare: DataShareService,
    private router: Router,
    private api: ApiService,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
      this.filterDataBySearchText();
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.tab && changes.tab.currentValue !== undefined) {
      this.tabUrl = this.tab?.meta?.['url'] ? this.tab.meta['url'] : '';
      this.searchText = this.isNotificationCenter ? this.searchText : '';
      this.resetParams();
      this.reloadNotificationsData();
      this.placeholder = this.tab?.meta?.placeholder ? this.tab.meta.placeholder : 'Search for leads, line items, goals, campaigns';
    }

    if ((changes.isShowUnread?.currentValue !== undefined && !changes.isShowUnread?.firstChange)
      || (changes.searchText?.currentValue !== undefined && !changes.searchText?.firstChange)) {
          this.filterDataBySearchText();
    }
  }

  filterDataBySearchText() {
    this.resetParams();
    this.reloadNotificationsData();
  }

  resetParams() {
    this.resetNotificationData();
    this.setExtraParamsToFetchNotificationData();
  }

  resetNotificationData() {
    const userProfileDetails = JSON.parse(localStorage.getItem('userProfileDetails'));
    this.startHistory = 0;
    this.notificationsData = [];
    this.params = {
      'start': 0,
      'depth': 1,
      'search': this.searchText
    };
    this.params['user'] = userProfileDetails?.['id'] ? userProfileDetails['id'] : '';
  }

  setExtraParamsToFetchNotificationData() {
    if (this.isShowUnread) {
      this.params['is_read'] = false;
    } else {
      delete this.params['is_read'];
    }
    this.params = this.tab?.meta?.extraParams ? { ...this.params, ...this.tab.meta.extraParams } : this.params;
  }

  unsetLoader() {
    this.scrollLoader = false;
    this.notificationDetailDataFetch = true;
    this.dataShare.setLoaderState({ loading: false, loaderPosition: 80 });
  }

  getData() {
    if (this.startHistory !== null) {
      this.scrollLoader = true;
      if (this.tabUrl) {
        const url = this.tabUrl + this.api.toQueryParams(this.params);
        this.api.getBaseURL(url).subscribe({
          next: result => {
            if (result && result.results && result.results.length > 0) {
              this.notificationsData = this.notificationsData.concat(result['results']);
              this.startHistory += result['results'].length;
              this.notificationsData.forEach((notification, index) => {
                notification['background_color'] = notification?.['logo'] ? '' : this.getRandomColor();
                this.showActionButton[index] = false;
              });
              this.isMarkASReadDisabled = this.notificationsData.findIndex(el => !el.is_read) > -1 ? false : true;
            } else {
              this.startHistory = null;
            }
            this.unsetLoader();
            this.cdr.detectChanges();
          }, error: error => {
            this.unsetLoader();
          }
        });
      } else {
        this.unsetLoader();
      }
    }
  }
  
  getTimeDifference(date) {
    return (new Date().toDateString() === new Date(date).toDateString());
  }

  getLatestNotificationIndex(notification, i) {
    if (i === 0 && notification?.created_date && this.getTimeDifference(notification.created_date)) {
      return true;
    }
  }

  getOlderNotificationIndex(notification, i) {
    if (notification?.created_date && !this.getTimeDifference(notification.created_date)) {
      if ((this.notificationsData[i - 1]?.created_date && this.getTimeDifference(this.notificationsData[i - 1].created_date))) {
        return true;
      }
    }
  }

  onKeyUp(searchTextValue: string) {
    this.subject.next(searchTextValue);
  }

  getFilterCount(filterData) {
    const length = filterData[0] !== -1 ? filterData.length : 0;
    return length;
  }

  @HostListener('scroll')
  scroll() {
    let obj = this.isNotificationCenter ? document.getElementById('horizontal-notifications-scroll') : document.getElementById('notifications-scroll');
    if (Math.round(obj.scrollTop) === (obj.scrollHeight - obj.offsetHeight) && this.startHistory !== null) {
      this.params['start'] = this.startHistory;
      if (!this.scrollLoader)
        this.getData();
    }
  }

  reloadNotificationsData() {
    this.notificationDetailDataFetch = false;
    this.getData();
  }

  markAsRead(notificationIndex) {
    if (typeof(notificationIndex) == 'string') {
      let params = { user : this.params['user'] ? this.params['user'] : ''};
      if(this.tab?.meta?.['model']) {
        params['push_notification__content_type__model'] = this.tab.meta['model'];
      }
      this.notificationDetailDataFetch = false;
      this.scrollLoader = true;
      this.api.markAllNotificationAsRead(params).subscribe(res => {
        this.resetParams();
        this.reloadNotificationsData();
        this.dataShare.setNotificationAction({ 'IsMarkAsReadNotification': true });
      }, err => {
        this.unsetLoader;
      });
    } else if (typeof(notificationIndex) == 'number' && this.notificationsData?.[notificationIndex]?.['id']) {
      this.api.markNotificationAsRead(this.notificationsData[notificationIndex]['id'], { 'is_read': true }).subscribe(res => {
        if (res) {
          this.notificationsData[notificationIndex].is_read = true;
          this.dataShare.setNotificationAction({ 'IsMarkAsReadNotification': true });
        }
      }, err => {
      });
    }
  }

  navigateToDetailPage(notification) {
    if (notification?.push_notification?.content_type?.model && notification?.object_data?.id) {
      return this.notificationService.setURLToDetailPage(this.clickThroughUrlConfigs, notification.push_notification.content_type.model, notification.object_data.id);
    } 
  }

  setMarkAsReadOnNav(notification) {
     this.notificationService.setMarkAsReadBeforeNavigation(this.navigateToDetailPage(notification), notification, 'id', this.configMeta);
  }

  onDropdownSelect($event) {
    if ($event) {
      this.notificationService.actionOnDropdownSelect($event);
    }
  }

  setCreatedByText(createdBy) {
    createdBy = createdBy.split(' ').slice(0, 2).join(' ');
    return  createdBy.match(/\b(\w)/g).join('');
  }

  getRandomColor() {
    return Utility.getRandomColor(['#37DEFC', '#FC4CC5', '#7B40FF', '#FF9800']);
  }
}
