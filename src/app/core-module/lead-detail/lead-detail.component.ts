import { Component, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { bottomHalfLoadingAnimation, titleLoadingAnimation, topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-lead-detail',
  templateUrl: './lead-detail.component.html',
  styleUrls: ['./lead-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [titleLoadingAnimation, topHalfLoadingAnimation, bottomHalfLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})

export class LeadDetailComponent implements OnInit, OnDestroy {
  @ViewChild('title') title: ElementRef;
  id: number;
  data: any;
  data_dict: {};
  end = 3;
  leadOptionsCount: number;
  expand = false;
  expandMetaData = false;
  expandDeliveryStatus = false;
  summaryPaneHidden: boolean;
  expandTableView = false;
  page: string;
  loaded = false;
  metaDataLoaded = false;
  metaDataConfig = {
    templateRows: 3,
    isDetailPage: true
  };
  routeSubscription: Subscription;
  Utility = Utility;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private route: ActivatedRoute,
    private router: Router,
    private dataShare: DataShareService,
    private changeDetector: ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService) { }

  ngOnInit() {
    this.dataShare.toggleCampaignPushAdServerStatus(false);
    this.page = DatatableConfig.LEAD_DETAILS;
    this.routeSubscription = this.route.params.subscribe(params => {
      this.id = params['id'];
    });
  }

  getBaseData(result: any) {
    this.data = result;
    this.loaded = true;
    this.changeDetector.detectChanges();
    (this.data?.current_user_permission) ? this.dataShare.setPermission(this.data.current_user_permission) : '';
    if (this.data) {
      this.data = result;
      this.breadcrumbService.addBreadcrumb({ type: 'Lead Detail', label: this.data.name, url: this.router.url });
      setTimeout(() => {
        this.dataShare.setStickyHeaderTitle({
          'page': 'summary', 'icon': 'icon2-leads', 'data': this.data, 'id': this.id,'widgetStatus' : this.data.leadStatusWidget,
          'filterKey': 'id'
        });
      }, 300);
    }
  }

  hideSummaryPane(event: boolean) {
    this.summaryPaneHidden = event;
  }

  onExpandMetadata(event: boolean) {
    this.expandMetaData = event;
  }
  
  onExpandDeliveryStatus(event: boolean) {
    this.expandDeliveryStatus = event;
  }

  toggleView(event: boolean) {
    this.expandTableView = event;
  }

  expandView() {
    this.expand = !this.expand;
  }

  ngOnDestroy() {
    this.routeSubscription.unsubscribe();
  }
}
