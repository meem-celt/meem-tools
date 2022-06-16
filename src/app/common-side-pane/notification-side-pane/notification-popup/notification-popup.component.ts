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
  notificationSubscription: Subscription;
  routeSubscription: Subscription;
  notificationArr = [];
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
        this.notificationArr.push(value);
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
    // setTimeout(() => {
    //   this.ngOnDestroy();
    // }, 3000);
  }


  removeComp(index) {
    if (this.notificationArr?.[index])
      delete this.notificationArr[index];
  }

  ngOnDestroy() {
    this.notificationSubscription.unsubscribe();
    this.routeSubscription.unsubscribe();
  }

}
