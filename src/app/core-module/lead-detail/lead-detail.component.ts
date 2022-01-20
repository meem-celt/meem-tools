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
  lineItemPaneToggle: boolean;
  editButtonToggle: boolean;
  goalPaneToggle: boolean;
  summaryPaneHidden: boolean;
  expandTableView = false;
  page: string;
  lineItemClickId: number;
  goalClickId: number;
  loaded = false;
  metaDataLoaded = false;
  revenueReconcilationToggle: boolean;
  revenueReconcilationEditToggle: boolean;
  leadDetailInfo: any;
  contextualPageName: string;
  goalClickName: String;
  reconEditTab;
  reconTab;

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

  @ViewChild('leadOptions') leadOptions: ElementRef;
  constructor(private route: ActivatedRoute,
    private router: Router,
    private service: ApiService,
    private dataShare: DataShareService,
    private changeDetector: ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService,
    private mixpanelService: MixpanelService) {
    this.dataShare.toggleEditPencilTopHeaderState(true);
    this.dataShare.toggleCampaignPushAdServerStatus(false);
    
    this.dataShare.getLeadMetaDataState().subscribe(result=>{
      if(result){
        this.getMetaData();
        this.dataShare.setLeadMetaDataState(false);
      }
    })
    this.dataShare.getToggleEditPaneState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.editButtonToggle = result['isOpened'];
        this.isConfigDisabled = result['isConfigDisabled'];
        this.errorMessage = result['errorMessage'];
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
    });
    this.dataShare.getLineItemPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.lineItemPaneToggle = result['isOpened'];
        this.lineItemClickId = result['id'];
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
    });
    this.dataShare.getGoalPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.goalPaneToggle = result['isOpened'];
        this.goalClickId = result['id'];
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
    });

    this.dataShare.getRevenueReconcilationPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.revenueReconcilationToggle = result['isOpened'];
        this.reconTab = result['tab'];
        this.leadDetailInfo = { 'page': 'leadDetail', 'id': this.id };
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
    });

    this.dataShare.getTicketsPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.ticketPaneToggle = result['isOpened'];
        this.ticketClickId = result['id'];
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
    });

    this.dataShare.getToggleEditTicketPaneState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.editTicketButtonToggle = result['isOpened'];
        this.ticketClickId = result['id'];
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
    });

    this.dataShare.getRevenueReconcilationEditPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.revenueReconcilationEditToggle = result['isOpened'];
        this.goalClickName = result['name'];
        this.reconEditTab = result['tab'];
        this.leadDetailInfo = { 'name': result['name'], 'id': result['id'], 'leadName': result['leadName'], 'leadId': result['leadId'] };
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
      if (result['id']) {
        this.goalClickId = result['id'].toString();
      }
    });

    this.dataShare.getApprovalPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
           this.leadApprovalToggle = result['isOpened'];
           this.leadClickId = result['id'];
           this.leadClickName = result['name'];
           this.summaryPaneTab = result['tab'];
           if (result['isOpened']) {
             document.querySelector("body").style.overflow = "hidden";
           } else {
             document.querySelector("body").style.overflow = "auto";
           }
      }
    });

    this.page = DatatableConfig.LEAD_DETAILS;
  }

  ngOnInit() {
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

  openTicketEditPane() {
    let id = this.ticketClickId;
    this.dataShare.toggleTicketsPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
    this.dataShare.toggleEditTicketPaneState({ 'isOpened': true, 'activeURL': this.router.url, id: id });
  }

  getMetaData() {
    this.startTime = new Date().getTime();
    this.service.getLeadMetadata(this.id).subscribe(result => {
      this.metaDataLoaded = true;
      this.data_dict = result;
      this.count = Object.keys(this.data_dict).length;
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent('Metadata');
    },
    error => {
      this.data_dict = [];
    });
  }

  getData() {
    this.dataSubscription = this.service.getLeadCaptionData(this.id).subscribe(result => {
      this.data = result;
      this.loaded = true;
      this.leadDetailInfo = { 'page': 'leadDetail', 'id': this.id };
      this.changeDetector.detectChanges();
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
    this.getMetaData();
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

  reloadPage(event) {
    this.getLeadData();
  }

  toggleRevenueReconcilation() {
    this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': true, 'activeURL': this.router.url });
  }

  ngOnDestroy() {
    localStorage.removeItem('leadId');
    this.dataSubscription.unsubscribe();
    this.routeSubscription.unsubscribe();
    this.pageReloadSubscription.unsubscribe();
  }

  reloadComponent(event) {
    if(event) {
      this.metaDataLoaded = false;
      this.getMetaData();
    }
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(title) {
    this.mixpanelService.widgetUpdated(title, false, this.startTime, this.endTime);
  }
}
