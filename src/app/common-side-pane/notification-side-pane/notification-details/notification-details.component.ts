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
      "name": "Akhil",
      "message": "Nadia Khan has pushed Goal 1231",
      "modified_date": "2022-04-29T11:12:51.239212Z",
      "contentData": {
        "type": "goal",
        "id": 8831,
        "name": "goal_1",
      },
      "isRead": false,
      "comment": "hi how are you ?",
      "logo": ""
    },
    {
      "name": "Abhishek",
      "message": "Abhishek has pushed Goal 1231",
      "modified_date": "2022-04-29T11:12:51.239212Z",
      "contentData": {
        "type": "lead",
        "id": 8830,
        "name": "lead_1",
      },
      "isRead": true,
      "comment": "hi how are you ?",
      "logo": ""
    },
    {
      "name": "Sachin",
      "message": "Sachin has pushed Goal 1231",
      "modified_date": "2022-04-29T11:12:51.239212Z",
      "contentData": {
        "type": "goal",
        "id": 8829,
        "name": "goal_1",
      },
      "isRead": false,
      "comment": "hi how are you ?",
      "logo": ""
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
        notification['background_color'] = notification?.logo ? '' : this.dataShare.getRandomColor();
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
    if (notification?.contentData?.type && notification?.contentData?.id && this.clickThroughUrlConfigs[notification.contentData.type]
      && notification?.contentData?.id && !isNaN(Number(notification.contentData.id))) {
      this.router.navigate([]).then(result => { window.open(this.clickThroughUrlConfigs[notification.contentData.type] + notification.contentData.id, '_blank') });;
    }
  }

}
