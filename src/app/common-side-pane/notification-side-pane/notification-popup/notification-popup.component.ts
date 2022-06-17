import { Component, ElementRef, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { NotificationShare } from 'src/app/_services/notitificationShare.service';

@Component({
  selector: 'app-notification-popup',
  templateUrl: './notification-popup.component.html',
  styleUrls: ['./notification-popup.component.scss']
})
export class NotificationPopupComponent implements OnDestroy {
  @Input() notification;
  @ViewChild('target') target: ElementRef;
  @ViewChild('popupRef') popupRef: ElementRef;
  notificationSubscription: Subscription;
  routeSubscription: Subscription;
  notificationArr = [];
  widthArr = [];
  constructor(private elementRef: ElementRef,
    private notificationShare: NotificationShare,
    private router: Router) {
    this.routeSubscription = this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.notificationArr = [];
      }
    });
    this.notificationSubscription = this.notificationShare.getOverallNotifications().subscribe(value => {
      if (value) {
        if (this.notificationArr.length >= 3) {
          this.notificationArr.shift();
          this.notificationArr.push(value);
        } else {
          this.notificationArr.push(value);
        }
        // remove the last notification after 5 seconds automatically
        setTimeout(() => {
          this.removeComp(0);
        }, 5000);
      }
    });
    document.documentElement.style.setProperty('--margin_right', '0px');
  }

  ngAfterViewInit() {
    if (this.target) {
      let targetStyle = window.getComputedStyle(this.target.nativeElement, null);
      let margin = targetStyle.getPropertyValue("margin-right");
      if (margin) {
        // add 50px  for smaller screens
        margin = margin === '0px' ? '50px' : margin;
        document.documentElement.style.setProperty('--margin_right', margin);
      }
    }
  }

  getTargetStyle(type) {
    if (this.popupRef) {
      const targetStyle = window.getComputedStyle(this.popupRef.nativeElement, null);
      const style = targetStyle.getPropertyValue(type).split('p')[0];
      return style;
    }
  }

  setStyleForPopup(type, index) {
    switch (type) {
      case ('width'):
        return this.getTargetStyle('width') ? Number(this.getTargetStyle('width')) + 16 * index : '';
      case ('right'):
        return this.getTargetStyle('right') ? Number(this.getTargetStyle('right')) - (8 * index) : '';
      case ('top'):
        return this.getTargetStyle('top') ? Number(this.getTargetStyle('top')) - (8 * index) : '';
      default:
        return ''
    }
  }

  removeComp(index) {
    if (this.notificationArr?.[index]) {
      this.notificationArr.splice(index, 1);
    }
  }

  ngOnDestroy() {
    this.notificationSubscription.unsubscribe();
    this.routeSubscription.unsubscribe();
  }

}
