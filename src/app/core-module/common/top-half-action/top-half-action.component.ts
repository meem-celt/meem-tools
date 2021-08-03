import { Component, OnInit, ChangeDetectorRef, ViewChild, AfterViewInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-top-half-action',
  templateUrl: './top-half-action.component.html',
  styleUrls: ['./top-half-action.component.scss']
})
export class TopHalfActionComponent implements OnInit, AfterViewInit, OnDestroy {
  reconIcon: boolean = false;
  excludedRoutes = ['campaignDetail'];
  includeReconIconRoutes = ['leadDetail', 'goalDetail'];
  hideIcon = false;
  isApproval = false;
  isToBeApprove = false;
  pageId;
  isSubmitToCreateDeal = false;

  private routeSub: Subscription;

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
  ) {
    this.excludedRoutes.forEach(route => {
      if (router.url.includes(route)) {
        this.hideIcon = true;
      }
    });
  }

  ngOnInit(): void {
    this.routeSub = this.route.params.subscribe(params => {
      this.pageId = params['id'];
    });

    this.includeReconIconRoutes.forEach(route => {
      if (this.router.url.includes(route)) {
        this.reconIcon = true;
      }
    });
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  toggleRevenueReconcilation() {
    //open recon side pane in lead and goal detail page
    this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': true, 'activeURL': this.router.url });
  }

  ngOnDestroy() {
    this.routeSub.unsubscribe();
  }

  checkIfExist(event) {
    if(event) {
      if(event['type']) {
        this[event['type']] = event['value'];
      }
    }
  }
}