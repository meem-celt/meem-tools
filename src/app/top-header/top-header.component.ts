import { Component, OnInit, HostListener, Renderer2, ElementRef, ViewChild, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { DataShareService } from '../_services/dataShare.service';
import { UtilsService } from '../_services/utils.service';
import { Router, ActivatedRoute, NavigationStart } from '@angular/router';
import { NotificationShare } from '../_services/notitificationShare.service';
import { ApiService } from '../_services/api.service';
import { Title } from '@angular/platform-browser';
import { DatatableConfig } from '../_config/datatable.config';
import { NotificationService } from '../_services/notification.service';

@Component({
  selector: 'app-top-header',
  templateUrl: './top-header.component.html',
  styleUrls: ['./top-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TopHeaderComponent implements OnInit {
  sticky = false;
  date = new Date();
  dateString = this.date.getFullYear() + "-" + (this.date.getMonth() + 1) + '-' + this.date.getDate();
  title: string;
  @ViewChild('titleRef', { static: false }) titleRef: ElementRef;
  tooltip: HTMLElement;
  offset = 10;
  toolTipText: string;
  reportRead = true;
  icon;
  titleSubscription: any;
  permission: string;
  notificationRead = true;
  isPauseNotification = false;
  pauseNotificationValue;
  notificationCount = 0;

  constructor(private dataShare: DataShareService,
    private utilService: UtilsService,
    private router: Router,
    private renderer: Renderer2,
    private notificationShare: NotificationShare,
    private api: ApiService,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,
    private titleService: Title,
    private notificationService: NotificationService) {
      this.router.events.forEach((event) => {
        if (event instanceof NavigationStart) {
          this.icon = '';
          this.title = '';
          this.toolTipText = '';
        }
      });
    }

  ngOnInit() {
    if (this.titleSubscription) {
      this.titleSubscription.unsubscribe();
    }
    this.dataShare.getPermission().subscribe(permission => {
      permission ? this.permission = permission : '';
    });
    this.titleSubscription = this.dataShare.getStickyHeaderTitle().subscribe(result => {
      if(result['title']) {
        this.titleService.setTitle(result['title']);
      }
      if(result['data'] && result['data'].name) {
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

  @HostListener("window:scroll", [])
  onWindowScroll() {
    this.sticky = window.pageYOffset >= 20;
    if (this.tooltip && this.toolTipText && this.title !== this.toolTipText && this.sticky) { this.hide(); }
  }

  @HostListener('mouseenter') onMouseEnter() {
    if (!this.tooltip && this.toolTipText && this.title !== this.toolTipText && this.sticky) { this.show(); }
  }

  @HostListener('mouseleave') onMouseLeave() {
    if (this.tooltip && this.toolTipText) { this.hide(); }
  }

  show() {
    this.create();
    this.setPosition();
    this.renderer.addClass(this.tooltip, 'tooltip');
    this.renderer.addClass(this.tooltip, 'ng-tooltip-show');
  }

  hide() {
    this.renderer.removeClass(this.tooltip, 'ng-tooltip-show');
    window.setTimeout(() => {
      if (this.tooltip) {
        this.renderer.removeChild(document.body, this.tooltip);
        this.tooltip = null;
      }
    }, 500);
  }

  create() {
    this.tooltip = this.renderer.createElement('span');

    this.renderer.appendChild(
      this.tooltip,
      this.renderer.createText(this.toolTipText) // textNode
    );
    this.renderer.appendChild(document.body, this.tooltip);
    this.renderer.addClass(this.tooltip, 'ng-tooltip');
    this.renderer.addClass(this.tooltip, `ng-tooltip-top`);
  }

  setPosition() {
    let paddingTop = 0;
    const hostPos = this.titleRef.nativeElement.getBoundingClientRect();
    const tooltipPos = this.tooltip.getBoundingClientRect();
    const scrollPos = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    let style = getComputedStyle(this.titleRef.nativeElement);
    if (style.paddingTop) {
      paddingTop = parseInt(style.paddingTop.split('p')[0]);
    }
    let topForTopTooltip = hostPos.top - tooltipPos.height - this.offset + scrollPos + paddingTop;
    let leftForTopTooltip = hostPos.left + (hostPos.width - tooltipPos.width) / 2;

    // bottom position    
    let topForBottomTooltip = hostPos.top + scrollPos + paddingTop + parseInt(style.height);
    let leftForBottomTooltip = hostPos.left + (hostPos.width - tooltipPos.width) / 2;

    // right position
    let topForRightTooltip = hostPos.top - this.offset + scrollPos + paddingTop;
    let leftForRightTooltip = hostPos.left + parseInt(style.width);

    //left position
    let topForLeftTooltip = hostPos.top - this.offset + scrollPos + paddingTop;
    let leftForLeftTooltip = hostPos.left + (hostPos.width - tooltipPos.width) - parseInt(style.width);
    if (topForTopTooltip > 0 && leftForTopTooltip > 0) {
      this.renderer.setStyle(this.tooltip, 'top', `${topForTopTooltip}px`);
      this.renderer.setStyle(this.tooltip, 'left', `${leftForTopTooltip}px`);
      this.renderer.addClass(this.tooltip, `ng-tooltip-top`);
    } else if (topForBottomTooltip > 0 && leftForBottomTooltip > 0) {
      this.renderer.setStyle(this.tooltip, 'top', `${topForBottomTooltip}px`);
      this.renderer.setStyle(this.tooltip, 'left', `${leftForBottomTooltip}px`);
      this.renderer.addClass(this.tooltip, `ng-tooltip-bottom`);
    } else if (topForLeftTooltip > 0 && leftForLeftTooltip > 0) {
      this.renderer.setStyle(this.tooltip, 'top', `${topForLeftTooltip}px`);
      this.renderer.setStyle(this.tooltip, 'left', `${leftForLeftTooltip}px`);
      this.renderer.addClass(this.tooltip, `ng-tooltip-right`);
    } else if (topForRightTooltip > 0 && leftForRightTooltip > 0) {
      this.renderer.setStyle(this.tooltip, 'top', `${topForRightTooltip}px`);
      this.renderer.setStyle(this.tooltip, 'left', `${leftForRightTooltip}px`);
      this.renderer.addClass(this.tooltip, `ng-tooltip-left`);
    }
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

  openPane(paneType: string) {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': paneType });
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
