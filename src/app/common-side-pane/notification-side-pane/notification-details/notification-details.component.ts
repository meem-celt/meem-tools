import { Component, HostListener, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { Subject } from 'rxjs';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { debounceTime } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';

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
  notificationDetailDataFetch = false;
  private subject: Subject<any> = new Subject();
  scrollLoader = false;
  showActionButton = {};
  params = {};
  notificationsData = [];
  startHistory = 0;
  placeholder = '';
  constructor(private dataShare: DataShareService,
    private router: Router,
    private api: ApiService) { }

  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
      this.filterDataBySearchText();
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.tab && changes.tab.currentValue !== undefined) {
      this.searchText = '';
      this.resetParams();
      this.reloadNotificationsData();
      this.placeholder = this.tab?.meta?.placeholder ? this.tab.meta.placeholder : 'Search for leads, line items, goals, campaigns';
    }

    if (changes && changes.isShowUnread && changes.isShowUnread.currentValue !== undefined && !changes.isShowUnread.firstChange) {
      this.filterDataBySearchText();
    }

    if (changes && changes.searchText && changes.searchText.currentValue !== undefined) {
      this.filterDataBySearchText();
    }
  }

  filterDataBySearchText() {
    this.resetParams();
    this.params['search'] = this.searchText;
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
      'fields': 'id,is_read,content_type,created_date,content_object,push_notification__parsed_message,object_data',
      'search': ''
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

  getData() {
    if (this.startHistory !== null) {
      this.scrollLoader = true;
      this.api.getNotificationsByContent(this.api.toQueryParams(this.params)).subscribe(result => {
        if (result && result.results && result.results.length > 0) {
          this.notificationsData = this.notificationsData.concat(result['results']);
          this.startHistory += result['results'].length;
          this.notificationsData.forEach((notification, index) => {
            notification['background_color'] = notification?.['logo'] ? '' : this.dataShare.getRandomColor();
            this.showActionButton[index] = false;
          });
        } else {
          this.startHistory = null;
        }
        this.notificationDetailDataFetch = true;
        this.dataShare.setLoaderState({ loading: false, loaderPosition: 80 });
        this.scrollLoader = false;
      }, err => {
        this.scrollLoader = false;
        this.notificationDetailDataFetch = true;
        this.dataShare.setLoaderState({ loading: false, loaderPosition: 80 });
      });
    }
  }
 
  getTimeDifference(date) {
    return (new Date().getTime() - new Date(date).getTime()) / (1000 * 3600 * 24);
  }

  getLatestNotificationIndex(notification, i) {
    if (i === 0 && notification?.created_date && this.getTimeDifference(notification.created_date) < 1) {
      return true;
    }
  }

  getOlderNotificationIndex(notification, i) {
    if (notification?.created_date && this.getTimeDifference(notification.created_date) > 1) {
      if (i === 0 || (this.notificationsData[i - 1]?.created_date && this.getTimeDifference(this.notificationsData[i - 1].created_date) < 1)) {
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
    let obj = this.isNotificationCenter ? document.getElementById('horizontol-notifications-scroll') : document.getElementById('notifications-scroll');
    if (Math.round(obj.scrollTop) === (obj.scrollHeight - obj.offsetHeight) && this.startHistory !== null) {
      this.params['start'] = this.startHistory;
      if (!this.scrollLoader)
        this.getData();
    }
  }

  reloadNotificationsData() {
    this.notificationDetailDataFetch = false
    this.getData();
  }

  markAsRead(notificationIndex?: number) {
    if (!notificationIndex.toString()) {
      this.reloadNotificationsData();
    } else if (this.notificationsData?.[notificationIndex]?.['id']) {
      this.api.markNotificationAsRead(this.notificationsData[notificationIndex]['id'], { 'is_read': true }).subscribe(res => {
        if (res) {
          this.notificationsData[notificationIndex].is_read = true;
        }
      }, err => {
      });
    }
  }

  navigateToDetailPage(notification) {
    if (notification?.push_notification?.content_type?.model && notification?.object_data?.id && this.clickThroughUrlConfigs[notification.push_notification.content_type.model]
      && notification?.object_data?.id && !isNaN(Number(notification.object_data.id))) {
      return this.clickThroughUrlConfigs[notification.push_notification.content_type.model] + notification.object_data.id;
    } else {
      return 'javascript:;'
    }
  }

  setMarkAsReadOnNav(notification, index) {
    if (notification && this.navigateToDetailPage(notification) && this.navigateToDetailPage(notification) !== 'javascript:;') {
      this.markAsRead(index);
    }
  }

}
