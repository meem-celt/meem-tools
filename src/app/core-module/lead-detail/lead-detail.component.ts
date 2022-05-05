import { Component, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Subscription } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../_services/api.service';
import { BreadcrumbService } from '../../_services/breadcrumb.service';
import { DataShareService } from '../../_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { bottomHalfLoadingAnimation, titleLoadingAnimation, topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { Utility } from 'src/app/_helper/utils';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-lead-detail',
  templateUrl: './lead-detail.component.html',
  styleUrls: ['./lead-detail.component.scss'],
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
  count: number;
  leadOptionsCount: number;
  expand = false;
  expandMetaData = false;
  expandDeliveryStatus = false;
  summaryPaneHidden: boolean;
  expandTableView = false;
  page: string;
  loaded = false;
  metaDataLoaded = false;
  revenueReconcilationToggle: boolean;
  revenueReconcilationEditToggle: boolean;
  leadDetailInfo: any;
  contextualPageName: string;
  goalClickName: String;
  reconEditTab;
  reconTab;
  metaDataConfig = {
    templateRows: 3,
    isDetailPage: true
  };

  /* Variables for Tickets Pane */
  ticketPaneToggle: boolean = false;
  ticketClickId: string;
  editTicketButtonToggle: boolean = false;
  isConfigDisabled = false;
  errorMessage;

  leadApprovalToggle: boolean;
  paneKey: string;
  leadClickName:string;
  leadClickId:string;
  summaryPaneTab;

  dataSubscription: Subscription;
  routeSubscription: Subscription;
  pageReloadSubscription: Subscription;
  Utility = Utility;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private route: ActivatedRoute,
    private router: Router,
    private service: ApiService,
    private dataShare: DataShareService,
    private changeDetector: ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService) { }

  ngOnInit() {
    this.dataShare.toggleCampaignPushAdServerStatus(false);
    this.page = DatatableConfig.LEAD_DETAILS;
    this.routeSubscription = this.route.params.subscribe(params => {
      this.id = params['id'];

      if (this.id) {
        this.getLeadData();
      }
    });
    this.pageReloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result && this.id) {
        this.getLeadData();
      }
    });
    document.documentElement.style.setProperty('--cards-columns-count', '4');
  }

  getData() {
    this.dataSubscription = this.service.getLeadCaptionData(this.id).subscribe(result => {
      this.data = result;
      this.loaded = true;
      this.changeDetector.detectChanges();
      (this.data?.current_user_permission) ? this.dataShare.setPermission(this.data.current_user_permission) : '';
      if (this.data) {
        this.data = result;
        this.breadcrumbService.addBreadcrumb({ type: 'Lead Detail', label: this.data.name, url: this.router.url })
        setTimeout(() => {
          this.dataShare.setStickyHeaderTitle({
            'page': 'summary', 'icon': 'icon2-leads', 'data': this.data, 'id': this.id,'widgetStatus' : this.data.leadStatusWidget,
            'filterKey': 'id'
          });
        }, 300);
      }
    });
  }

  hideSummaryPane(event) {
    this.summaryPaneHidden = event;
  }

  getLeadData() {
    this.getData();
  }

  onExpandMetadata(event) {
    this.expandMetaData = event;

  }
  
  onExpandDeliveryStatus(event) {
    this.expandDeliveryStatus = event;
  }

  setElementCount(count) {
    this.count = count;
  }

  toggleView(event) {
    this.expandTableView = event;
  }

  expandView() {
    this.expand = !this.expand;
  }

  ngOnDestroy() {
    localStorage.removeItem('leadId');
    this.dataSubscription.unsubscribe();
    this.routeSubscription.unsubscribe();
    this.pageReloadSubscription.unsubscribe();
  }

  reloadComponent(event) {
    if(event) {
      this.getLeadData();
    }
  }
}
