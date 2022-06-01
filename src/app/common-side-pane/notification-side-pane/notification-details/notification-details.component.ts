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
  notificationsData = [
    {
      "id": "12321",
      "created_date": "2022-04-29T11:12:51.239212Z",
      "message": "Nadia Khan has pushed Frooti_Nov_Sep",
      "content_type": {
        "model": "goal",
        "id": 8830,
        "app_label": "Frooti_Nov_Sep",
      },
      "is_read": false,
      "html_message": "html",
      "message3": "hi how are you ?",
      "content_object": { "name": "Frooti_Nov_Sep", "id": "8830" },
      "notification_type": ""
    },
    {
      "id": "12322",
      "created_date": "2022-04-29T11:12:51.239212Z",
      "message": "Sachin has pushed Goal 1231",
      "content_type": {
        "model": "goal",
        "id": 8829,
        "app_label": "Goal 1231",
      },
      "is_read": false,
      "html_message": "html",
      "message3": "This is a comment",
      "content_object": { "name": "Goal 1231", "id": "8829" },
      "notification_type": ""
    },
    {
      "id": "12321",
      "created_date": "2022-04-29T11:12:51.239212Z",
      "message": "Ravi Menon mentioned you in comment",
      "content_type": {
        "model": "lead",
        "id": 8831,
        "app_label": "lead_1",
      },
      "is_read": false,
      "html_message": "html",
      "message3": "Team what is update on this lead?",
      "content_object": { "name": "lead_1", "id": "8828" },
      "notification_type": ""
    }
  ];
  constructor(private dataShare: DataShareService,
    private router: Router) { }

  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
    });
    this.getData();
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
    if (this.notificationsData) {
      let x = this.notificationsData[0];
      for (let i = 0; i <= 20; i++) {
        this.notificationsData.push(x)
      }
      this.notificationsData.forEach((notification, index) => {
        notification['background_color'] = notification?.['logo'] ? '' : this.dataShare.getRandomColor();
        this.showActionButton[index] = false;
      });
    }
    setTimeout(res => {
      this.notificationDetailDataFetch = true;
      this.scrollLoader = false;
    }, 2000)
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
