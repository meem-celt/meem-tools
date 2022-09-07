import { Component, OnInit, HostListener, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { NotificationShare } from 'src/app/_services/notitificationShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { format } from 'date-fns/esm';
import { NotificationService } from 'src/app/_services/notification.service';

@Component({
  selector: 'app-top-header',
  templateUrl: './top-header.component.html',
  styleUrls: ['./top-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TopHeaderComponent implements OnInit {
  sticky = false;
  dateString = format(new Date(), "dd MMM '\''") + format(new Date(), "yy");
  reportRead = true;
  titleSubscription: any;
  permission: string;
  notificationRead = true;
  isPauseNotification = false;
  pauseNotificationValue;
  notificationCount = 0;

  constructor(private dataShare: DataShareService,
    private utilService: UtilsService,
    private notificationShare: NotificationShare,
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,
    private titleService: Title,
    private notificationService: NotificationService) { }

  ngOnInit() {
    if (this.titleSubscription) {
      this.titleSubscription.unsubscribe();
    }
    this.dataShare.getPermission().subscribe(permission => {
      permission ? this.permission = permission : '';
    });
    this.titleSubscription = this.dataShare.getStickyHeaderTitle().subscribe(result => {
      if (result['title']) {
        this.titleService.setTitle(result['title']);
      }
      if (result['data'] && result['data'].name) {
        this.titleService.setTitle(result['data'].name);
      }
      this.cdr.detectChanges();
    });

    this.notificationShare.getReports().subscribe(value => {
      this.reportsNotification(value);
      this.isNotificationRead();
    });

    this.dataShare.getNotificationAction().subscribe(res => {
       if(res?.['IsDNDEnabled']) {
        this.isPauseNotificationsEnabled();
       }
       if(res?.['IsMarkAsReadNotification']) {
        this.getNotificationsCount();
       }
    });
    
    this.isNotificationRead();
    this.getNotificationsCount();
    this.isPauseNotificationsEnabled();
    this.route.queryParams.subscribe(params => {
      if (params['notificationType'] && params['notificationId'] && params['objId']) {
        if (params['notificationType'] === 'reportjob') {
          const data = {
            'id': params['notificationId'],
            'report_id': params['objId'],
            'object_id': params['objId'],
            'readStatus': 'unread'
          }
          this.api.getNotification('notificationData/count/?'.concat(this.api.toQueryParams(data))).subscribe(result => {
            if (result > 0) {
              this.reportsNotification(data);
            }
          });
        }
      }
    });
  }

  isNotificationRead(params = {}) {
    params['content_type__model'] = 'reportjob';
    params['readStatus'] = 'unread';

    this.api.getNotification('notificationData/count/?'.concat(this.api.toQueryParams(params))).subscribe(result => {
      this.reportRead = !Boolean(result);
    });
  }

  reportsNotification(data) {
    if (data) {
      const markRead = {
        "id": data['notification_id'],
        "content_type__model": "reportjob"
      };
      this.api.putNotification('notificationData/markAllRead/?' + this.api.toQueryParams(markRead)).subscribe(result => {
        if (result) {
          this.reportRead = true;
        }
      });
      const report = {
        'fields': 'id,name,alias,start_date,end_date,report_file,author'
      };
      this.api.getReportsJob(data['report_id'], report).subscribe(result => {
        let html: string;
        if (result['author'].toLowerCase() == 'you') {
          html = '<span class="icon2-download w-color rounded-circle background-live-green p-2 mr-3"></span><span class="ml-2 d-color sbh-14">Report ready for download</span><span class="t-14 l-color ml-3">' + result['alias'] + '</span>';
        } else {
          html = '<span class="icon2-download w-color rounded-circle background-live-green p-2 mr-3"></span><span class="ml-2 d-color sbh-14">' + result['author'] + 'has shared a report with you.</span><span class="t-14 l-color ml-3"></span>';
        }
        let extraOptions = {
          html: html,
          action: [
            {
              text: "Close",
              onClick: (snack: any) => {
                this.utilService.clearToast(snack.id);
              }
            },
            {
              text: 'Download',
              color: '#228cff',
              onClick: (snack: any) => {
                let a = document.createElement("a");
                document.body.appendChild(a);
                a.href = result['report_file'];
                a.click();
                document.body.removeChild(a);
                this.isNotificationRead();
                this.utilService.clearToast(snack.id);
              }
            }
          ]
        };
        this.utilService.setToast('Report ready for download', 'success', extraOptions);
      });
    }
  }

  openPane(type: string) {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': type });
  }

  getNotificationsCount() {
    const userProfileDetails = JSON.parse(localStorage.getItem('userProfileDetails'));
    let params = {'user' : userProfileDetails?.['id'] ? userProfileDetails['id'] : '', 'is_read' : false };
    this.api.getNotificationsCount(this.api.toQueryParams(params)).subscribe(res => {
      if (!isNaN(res) && res >= 0) {
        this.notificationRead = res > 0 ? false : true;
        this.notificationCount = res;
        this.cdr.detectChanges();
      }
    });
  }
  
  @HostListener("window:scroll", [])
  onWindowScroll() {
    this.sticky = window.pageYOffset >= 20;
  }

  isPauseNotificationsEnabled() {
    const getPauseNotificationValue = async() => await this.notificationService.getIfPauseOrDNDNotificationEnabledByUser();
    getPauseNotificationValue().then(value => {
      this.isPauseNotification = value && value.length > 0 ? true : false;
      this.pauseNotificationValue = value  && Array.isArray(value) ? value.map(el => ' ' + el.dateTimeText + ' (' + el.type  + ')').join(',') : '';       
      this.cdr.detectChanges();
    });
  }

  ngOnDestroy() {
    this.titleSubscription.unsubscribe();
  }
}
