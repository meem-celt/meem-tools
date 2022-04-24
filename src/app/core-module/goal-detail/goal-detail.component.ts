import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { Subscription } from 'rxjs';
import { Utility } from 'src/app/_helper/utils';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-goal-detail',
  templateUrl: './goal-detail.component.html',
  styleUrls: ['./goal-detail.component.scss'],
  animations: [titleLoadingAnimation],
  host: {
    class:'d-flex container-fluid'
 } 
})
export class GoalDetailComponent implements OnInit {
  goalDetails;
  metaData = [];
  count;
  expandDeliveryStatus = false;
  goalId;
  counter;
  campainId;
  leadDetailId;
  leadData;
  end = 3;
  leadOptionsCount: number;
  expand = false;
  expandTableView = false;
  page = 'goalTargeting';
  goalTargeingData;
  expandMetaData = false;
  goalSummary;
  adServer;
  targetingType = "goal";
  isTargeting;
  metaDataConfig = {
    templateRows: 3,
    isDetailPage: true,
    mixPanelExpanded: false
  };

  @ViewChild('title', { static: false }) title: ElementRef;
  loaded = false;
  metaDataLoaded = false;
  revenueReconcilationToggle: boolean;
  goalDetailInfo: any;
  contextualPageName: string;

  dataSubscription: Subscription;
  routeSubscription: Subscription;
  pageReloadSubscription: Subscription;
  reloadSubscription: Subscription;
  tabLoadSubscription: Subscription;
  revenueReconcileSubscription: Subscription;

  Utility = Utility;
  
  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService, private route: ActivatedRoute, private router: Router,
    private dataShare: DataShareService, private changeDetector: ChangeDetectorRef, 
    private breadcrumbService: BreadcrumbService, private pageConfig : PageComponentActionsService) { }

  ngOnInit() {
    this.routeSubscription = this.route.params.subscribe(params => {
      this.goalId = params['id'];

      if (this.goalId) {
        this.getGoalDetailsData();
        this.getGoalTargetingData();
        this.getSummaryData();
      }
    });
    this.pageReloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result && this.goalId) {
        this.loaded = false;
        this.metaDataLoaded = false;
        this.getGoalDetailsData();
        this.getGoalTargetingData();
        this.getSummaryData();
        this.dataShare.toggleReloadDatatable(true);
        this.dataShare.toggleReloadTabCount(true);
      }
    });
    this.tabLoadSubscription = this.dataShare.getTabChanged().subscribe(result => {
      if (result) {
        this.getGoalTargetingData();
      }
    });
    this.reloadSubscription = this.dataShare.getReloadTargeting().subscribe(result => {
      if (result && this.goalId) {
        this.loaded = false;
        this.metaDataLoaded = false;
        this.getGoalDetailsData();
        this.getSummaryData();
      }
    });
  }

  onExpandDeliveryStatus(event) {
    this.expandDeliveryStatus = event;
  }

  expandView() {
    this.expand = !this.expand;
  }

  getGoalDetailsData() {
    this.dataSubscription = this.service.getGoalDeliveryDataById(this.goalId)
      .subscribe((result: any) => {
        this.goalDetails = result;
        this.breadcrumbService.addBreadcrumb({ type: 'Goal Detail', label: this.goalDetails.name, url: this.router.url })
        this.campainId = result.campaign.id;
        this.getData();
        this.counter = '1';
      });
  }

  getData() {
    const params = {"fields": "id,name,goalOptions,widget_data,campaign,object_state,content_type_id,content_type_name,server,current_user_permission", "depth": 3}
    this.service.getGoal(this.goalId, params).subscribe(result => {
      this.leadData = result;
      this.loaded = true;
      this.leadOptionsCount = result['goalOptions'].length;
      this.goalDetailInfo = { 'page': 'goalDetail', 'id': this.goalId };
      this.changeDetector.detectChanges();
      this.adServer = result['server']['name'];
        this.pageConfig.getPageComponentActions().subscribe(result => {
          if (this.adServer) {
            const isDisableTargeting = result.findIndex(el => el.name === (this.adServer.toLowerCase()).concat('GoalDisableTargeting'));
            if (isDisableTargeting > -1) {
              this.isTargeting = false;
            } else {
              this.isTargeting = true;
            }
          } else {
            this.isTargeting = true;
          }
        }, () => {
          this.isTargeting = false;
        });
      if (this.leadData) {
        setTimeout(() => {
          this.goalDetails['leadData'] = this.leadData;
          this.goalDetails['content_type_id'] = this.leadData['content_type_id'];
          this.goalDetails['content_type_name'] = this.leadData['content_type_name']
          this.dataShare.setStickyHeaderTitle({ 
            'page': 'summary', 'icon': 'icon2-goals', 'data': this.goalDetails, 'id': this.goalId,'widgetStatus' : this.goalDetails.leadData.widget_data,
            'filterKey': 'lineItem__campaignadtarget'
          });
          (this.goalDetails?.current_user_permission) ? this.dataShare.setPermission(this.goalDetails.current_user_permission) : '';
        }, 300);
      }
    });
  }

  getGoalTargetingData() {
   if(this.goalId) {
    this.service.getGoalTargetingData(this.goalId).subscribe(result => {
      this.goalTargeingData = result;
    }, err => {
      if(err) {
        this.goalTargeingData = {};
      }
    });
   }
  }
  
  toggleView($event) {
  }

  setElementCount(count) {
    this.count = count;
  }

  onExpandMetadata(event) {
    this.expandMetaData = event;
  }

  getSummaryData() {
    this.service.getGoalTargetingData(this.goalId)
      .subscribe((result: any) => {
        if (result) {
          this.goalSummary = result;
        }
      });
  }
  
  valueChangeDetect(event) {
    if (event) {
      this.getSummaryData();
    }
  }

  ngOnDestroy() {
    this.dataSubscription.unsubscribe();
    this.tabLoadSubscription.unsubscribe();
    this.reloadSubscription.unsubscribe();
    if (this.revenueReconcileSubscription) {
      this.revenueReconcileSubscription.unsubscribe();
    }
  }
}