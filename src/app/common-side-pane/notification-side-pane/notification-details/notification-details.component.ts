import { Component, HostListener, Input, OnInit, SimpleChanges } from '@angular/core';
import { Subject } from 'rxjs';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { debounceTime } from 'rxjs/operators';
import { Router } from '@angular/router';

@Component({
  selector: 'app-notification-details',
  templateUrl: './notification-details.component.html',
  styleUrls: ['./notification-details.component.scss']
})
export class NotificationDetailsComponent implements OnInit {
  @Input() tab;
  @Input() clickThroughUrlConfigs: {};
  @Input() isShowUnread: false;
  notificationDetailDataFetch = false;
  private subject: Subject<any> = new Subject();
  searchText: string = "";
  scrollLoader = false;
  showActionButton = {};
  params = {
    'start': 0
  }
  notificationsData = [];
  constructor(private dataShare: DataShareService,
    private router: Router) { }

  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.tab && changes.tab.currentValue !== undefined) {
      this.reloadNotificationsData();
    }

    if (changes && changes.isShowUnread && changes.isShowUnread.currentValue !== undefined) {
      this.params['isShowUnread'] = changes.isShowUnread.currentValue;
        this.reloadNotificationsData();
    }
  }

  getData() {
    this.scrollLoader = true;
    this.notificationsData = this.tab?.meta?.['notificationsData'] ? this.tab.meta['notificationsData'] : [];
    this.notificationsData.forEach((notification, index) => {
      notification['background_color'] = notification?.['logo'] ? '' : this.dataShare.getRandomColor();
      this.showActionButton[index] = false;
    });
    setTimeout(res => {
      this.notificationDetailDataFetch = true;
      this.scrollLoader = false;
    }, 2000);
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
    let obj = document.getElementById('notifications-scroll');
    // if (Math.round(obj.scrollTop) === (obj.scrollHeight - obj.offsetHeight) && this.startHistory !== null) {  
    //   this.params['start'] = this.startHistory;
    //   this.getData();
    // }
  }

  reloadNotificationsData() {
    this.notificationDetailDataFetch = false
    this.getData();
  }

  markAsRead(notification?: '') {
    if (!notification) {
      this.reloadNotificationsData();
    } else {

    }
  }

  navigateToDetailPage(notification) {
    if (notification?.content_type?.model && notification?.content_object?.id && this.clickThroughUrlConfigs[notification.content_type.model]
      && notification?.content_object?.id && !isNaN(Number(notification.content_object.id))) {
      return this.clickThroughUrlConfigs[notification.content_type.model] + notification.content_object.id;
    } else {
      return 'javascript:;'
    }
  }

}
