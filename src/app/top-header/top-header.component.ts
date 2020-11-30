import { Component, OnInit, HostListener, Renderer2, ElementRef, ViewChild } from '@angular/core';
import { DataShareService } from '../_services/dataShare.service';
import { Router, ActivatedRoute, NavigationStart } from '@angular/router';
import { NotiticationShare } from '../_services/notitificationShare.service';
import { ApiService } from '../_services/api.service';
import { SnackbarService } from '../snackbar/service/snackbar.service';

@Component({
  selector: 'app-top-header',
  templateUrl: './top-header.component.html',
  styleUrls: ['./top-header.component.scss']
})
export class TopHeaderComponent implements OnInit {
  sticky = false;
  date = new Date();
  dateString = this.date.getFullYear() + "-" + (this.date.getMonth() + 1) + '-' + this.date.getDate();
  addToggle = false;
  editPencil = false;
  title: string;
  @ViewChild('titleRef', { static: false }) titleRef: ElementRef;
  tooltip: HTMLElement;
  offset = 10;
  toolTipText: string;
  reportPane = false;
  reportRead = true;
  icon;

  constructor(private dataShare: DataShareService,
    private router: Router,
    private renderer : Renderer2,
    private notificationShare: NotiticationShare,
    private api: ApiService,
    private snackbarService: SnackbarService,
    private route: ActivatedRoute) {
      router.events.forEach((event) => {
        if (event instanceof NavigationStart) {
          this.icon = '';
        }
      });
    }

  ngOnInit() {
    this.dataShare.getToggleEditPencilTopHeaderState().subscribe(result => {
      this.editPencil = result;
    });
    this.dataShare.getStickyHeaderTitle().subscribe(result => {
      if (result.hasOwnProperty('tooltipText')) {
        this.toolTipText = result['tooltipText'];
      }
      if (result.hasOwnProperty('ellipsesText')) {
        this.title = result['ellipsesText'];
      }
      if (result.hasOwnProperty('icon')) {
        this.icon = result['icon'];
      }
    });

    this.notificationShare.getReports().subscribe(value => {
      this.reportsNotification(value);
      this.isNotificationRead();
    });
    this.isNotificationRead();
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
​
  @HostListener('mouseleave') onMouseLeave() {
    if (this.tooltip && this.toolTipText) { this.hide(); }
  }
​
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
    if(topForTopTooltip > 0 && leftForTopTooltip > 0) {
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

  toggle() {
    // this.addToggle = !this.addToggle;
    this.dataShare.toggleAddState({'isOpened': true, 'activeURL': this.router.url});
  }
  toggleEdit() {
    if (this.router.url.includes('lineItem')) {
      let routes = this.router.url.split('/');
      let id = routes[routes.length - 1];
      this.dataShare.toggleWizardState({'open': true, 'id': id, 'type': 'lineItemWizard', 'title': 'Line Item', 'createAnother': false, 'customDisplayData': false });
    } else {
      this.dataShare.toggleEditPaneState({'isOpened': true, 'activeURL': this.router.url});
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
      this.snackbarService.clear();
      this.api.getReportsJob(data['report_id'], report).subscribe(result => {
        let html;
        if (result['author'].toLowerCase() == 'you') {
          html = '<span class="icon2-download w-color rounded-circle background-live-green p-2 mr-3"></span><span class="ml-2 d-color sbh-14">Report ready for download</span><span class="t-14 l-color ml-3">' + result['alias'] + '</span>';
        } else {
          html = '<span class="icon2-download w-color rounded-circle background-live-green p-2 mr-3"></span><span class="ml-2 d-color sbh-14">' + result['author'] + 'has shared a report with you.</span><span class="t-14 l-color ml-3"></span>';
        }
        this.snackbarService.add({
          msg: 'Report ready for download',
          html: html,
          action: [
            {
              text: "Close",
              onClick: () => {
                this.snackbarService.clear();  
              }
            },
            {
            text: 'Download',
            color: '#228cff',
            onClick: ()=> {
              let a = document.createElement("a");
              document.body.appendChild(a);
              a.href = result['report_file'];
              a.click();
              document.body.removeChild(a);
              this.isNotificationRead();
              this.snackbarService.clear();
            }
          }],
          timeout: 5000
        });
      });
  }
  }
}
