import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, NavigationStart, NavigationEnd } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-top-half-action',
  templateUrl: './top-half-action.component.html',
  styleUrls: ['./top-half-action.component.scss']
})
export class TopHalfActionComponent implements OnInit {
  reconTab: boolean;
  excludedRoutes = ['campaignDetail'];
  hideIcon = false;

  constructor(
    private router: Router,
    private dataShare: DataShareService,
  ) {
    this.excludedRoutes.forEach(route => {
      if (router.url.includes(route)) {
        this.hideIcon = true;
      }
    })
    this.router.events.forEach((event) => {
      if (event instanceof NavigationEnd) {
        if (event['url'].includes('/leadDetail') || event.url.includes('/goalDetail')) {
          this.reconTab = true;
        } else {
          this.reconTab = false;
        }
      }
    });
  }

  ngOnInit(): void {
  }

  toggleRevenueReconcilation() {
    //this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': true, 'activeURL': this.router.url });
  }

}
