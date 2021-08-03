import { Component, OnInit, Input, ViewChild, ElementRef, HostListener, ChangeDetectorRef } from '@angular/core';
import { Subscription } from 'rxjs';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../_services/api.service';
import { BreadcrumbService } from '../../_services/breadcrumb.service';
import { DataShareService } from '../../_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { bottomHalfLoadingAnimation, titleLoadingAnimation, topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-lead-detail',
  templateUrl: './lead-detail.component.html',
  styleUrls: ['./lead-detail.component.scss'],
  animations: [titleLoadingAnimation, topHalfLoadingAnimation, bottomHalfLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})

export class LeadDetailComponent implements OnInit {
<<<<<<< HEAD
    @ViewChild('title') title: ElementRef;
    private routeSub: Subscription;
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
    expandTableView=false;
    page: string;
    lineItemClickId: number;
    goalClickId: number;
    loaded = false;
    metaDataLoaded = false;
    revenueReconcilationToggle: boolean;
    revenueReconcilationEditToggle: boolean;
    leadDetailInfo: any;
    contextualPageName: string;
    goalClickName :String;
    reconEditTab;
    reconTab;
    approvalPaneToggle: boolean;
    approvalPaneId: number;

    dataSubscription: any;
    
    @ViewChild('leadOptions') leadOptions: ElementRef;
    constructor(private route: ActivatedRoute,
        private router: Router,
        private service: ApiService,
        private dataShare: DataShareService,
        private changeDetector : ChangeDetectorRef,
        private breadcrumbService: BreadcrumbService) {
        this.dataShare.toggleEditPencilTopHeaderState(true);

        this.dataShare.getToggleEditPaneState().subscribe(result => {
            if (this.router.url === result['activeURL']) {
                this.editButtonToggle = result['isOpened'];
            }
        });
        this.dataShare.getLineItemPane().subscribe(result => {
          if (this.router.url === result['activeURL']) {
            this.lineItemPaneToggle = result['isOpened'];
            this.lineItemClickId = result['id'];
          }
        });
        this.dataShare.getGoalPane().subscribe(result => {
          if (this.router.url === result['activeURL']) {
            this.goalPaneToggle = result['isOpened'];
            this.goalClickId = result['id'];
          }
        });

        this.dataShare.getRevenueReconcilationPane().subscribe(result => {
          if (this.router.url === result['activeURL']) {
            this.revenueReconcilationToggle = result['isOpened'];
            this.reconTab = result['tab'];
            this.leadDetailInfo = { 'page': 'leadDetail', 'id': this.id };  
          }
        });
        
        this.dataShare.getRevenueReconcilationEditPane().subscribe(result => {
          if (this.router.url === result['activeURL']) {
             this.revenueReconcilationEditToggle = result['isOpened'];
             this.goalClickName = result['name'];
             this.reconEditTab = result['tab'];
             this.leadDetailInfo = { 'name' : result['name'], 'id': result['id'] , 'leadName' : result['leadName'] , 'leadId' : result['leadId'] };
          }
          if(result['id']) {
            this.goalClickId = result['id'].toString();
          }
        });

        //Approval Side Pane 
        this.dataShare.getApprovalPane().subscribe(result =>{
          if (this.router.url === result['activeURL']) {
            this.approvalPaneToggle = result['isOpened'];
            this.approvalPaneId = result['id'];
          }
        });

        this.page = DatatableConfig.LEAD_DETAILS;
    }
=======
  @ViewChild('title') title: ElementRef;
  private routeSub: Subscription;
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
>>>>>>> 0dc2e154eed9bb8646fd2fc482f98c4ac3c90988

  /* Variables for Tickets Pane */
  ticketPaneToggle: boolean = false;
  ticketClickId: string;
  editTicketButtonToggle: boolean = false;

  dataSubscription: any;

  @ViewChild('leadOptions') leadOptions: ElementRef;
  constructor(private route: ActivatedRoute,
    private router: Router,
    private service: ApiService,
    private dataShare: DataShareService,
    private changeDetector: ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService) {
    this.dataShare.toggleEditPencilTopHeaderState(true);

    this.dataShare.getToggleEditPaneState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.editButtonToggle = result['isOpened'];
      }
    });
    this.dataShare.getLineItemPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.lineItemPaneToggle = result['isOpened'];
        this.lineItemClickId = result['id'];
      }
    });
    this.dataShare.getGoalPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.goalPaneToggle = result['isOpened'];
        this.goalClickId = result['id'];
      }
    });

    this.dataShare.getRevenueReconcilationPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.revenueReconcilationToggle = result['isOpened'];
        this.reconTab = result['tab'];
        this.leadDetailInfo = { 'page': 'leadDetail', 'id': this.id };
      }
    });

    this.dataShare.getTicketsPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.ticketPaneToggle = result['isOpened'];
        this.ticketClickId = result['id'];
      }
    });

    this.dataShare.getToggleEditTicketPaneState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.editTicketButtonToggle = result['isOpened'];
        this.ticketClickId = result['id'];
      }
    });

    this.dataShare.getRevenueReconcilationEditPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.revenueReconcilationEditToggle = result['isOpened'];
        this.goalClickName = result['name'];
        this.reconEditTab = result['tab'];
        this.leadDetailInfo = { 'name': result['name'], 'id': result['id'], 'leadName': result['leadName'], 'leadId': result['leadId'] };
      }
      if (result['id']) {
        this.goalClickId = result['id'].toString();
      }
    });
    this.page = DatatableConfig.LEAD_DETAILS;
  }

  ngOnInit() {
    this.routeSub = this.route.params.subscribe(params => {
      this.id = params['id'];
      localStorage.setItem('leadId', this.id.toString());
      this.getLeadData();
    });
    document.documentElement.style.setProperty('--cards-columns-count', '4');
  }

  openTicketEditPane() {
    let id = this.ticketClickId;
    this.dataShare.toggleTicketsPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
    this.dataShare.toggleEditTicketPaneState({ 'isOpened': true, 'activeURL': this.router.url, id: id });
  }

  getMetaData() {
    this.service.getLeadMetadata(this.id).subscribe(result => {
      this.metaDataLoaded = true;
      this.data_dict = result;
      this.count = Object.keys(this.data_dict).length;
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
            'page': 'summary', 'icon': 'icon2-leads', 'data': this.data, 'id': this.id,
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
  calculateMetadataTableWidth() {
    let width = '';
    if (this.count >= 12 && this.count <= 14) {
      document.documentElement.style.setProperty('--cards-columns-count', '5');
      width = 'col-8';
    }
    else if (this.count >= 15 && this.count <= 17) {
      document.documentElement.style.setProperty('--cards-columns-count', '6');
      width = 'col-9';
    }
    else if (this.count >= 18 && this.count <= 20) {
      document.documentElement.style.setProperty('--cards-columns-count', '7');
      width = 'col-10';
    }
    else if (this.count >= 21 && this.count <= 23) {
      document.documentElement.style.setProperty('--cards-columns-count', '8');
      width = 'col-12';
    }

<<<<<<< HEAD
    toggleApprovalPane() {
      // open Approve side pane 
      this.dataShare.toggleApprovalPane({ 'isOpened': true, 'id': this.id });
    }
    ngOnDestroy() {
      localStorage.removeItem('leadId');
      this.dataSubscription.unsubscribe();
    }
=======
    return width;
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
  }
>>>>>>> 0dc2e154eed9bb8646fd2fc482f98c4ac3c90988
}
