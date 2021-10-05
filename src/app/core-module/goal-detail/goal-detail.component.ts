import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { Subscription } from 'rxjs';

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

  @ViewChild('title', { static: false }) title: ElementRef;
  loaded = false;
  metaDataLoaded = false;
  revenueReconcilationToggle: boolean;
  goalDetailInfo: any;
  contextualPageName: string;

  dataSubscription: any;
  reloadSubscription: Subscription;
  tabLoadSubscription: Subscription;
  revenueReconcileSubscription: Subscription;


  constructor(private service: ApiService, private route: ActivatedRoute, private router: Router, private datePipe: FormatDatePipe,
    private dataShare: DataShareService, private changeDetector: ChangeDetectorRef, private breadcrumbService: BreadcrumbService,
    private pageConfig : PageComponentActionsService ) {
    this.revenueReconcileSubscription = this.dataShare.getRevenueReconcilationPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.revenueReconcilationToggle = result['isOpened'];
      }
    });
    this.tabLoadSubscription = this.dataShare.getTabChanged().subscribe(result => {
      if(result) {
        this.getGoalTargetingData();
      }
    });

    this.reloadSubscription = this.dataShare.getReloadTargeting().subscribe(result => {
      if (result) {
        this.metaDataLoaded = false;
        this.route.params.subscribe(params => {
          this.goalId = params['id'];
          this.loaded = false;
          this.metaDataLoaded = false;
          this.getGoalDetailsData();
          this.getSummaryData();
        });
      }
    });
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.goalId = params['id'];
    });
    this.getGoalDetailsData();
    this.getGoalTargetingData();
    this.getSummaryData();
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
        this.getMetaData(this.goalId);
        this.counter = '1';
      });
  }

  getData() {
    const params = {"fields": "id,name,goalOptions,campaign", "depth": 3}
    this.service.getGoal(this.goalId, params).subscribe(result => {
      this.leadData = result;
      this.loaded = true;
      this.leadOptionsCount = result['goalOptions'].length;
      this.goalDetailInfo = { 'page': 'goalDetail', 'id': this.goalId };
      this.changeDetector.detectChanges();
      if (this.leadData) {
        setTimeout(() => {
          this.goalDetails['leadData'] = this.leadData;
          this.dataShare.setStickyHeaderTitle({
            'page': 'summary', 'icon': 'icon2-goals', 'data': this.goalDetails, 'id': this.goalId,
            'filterKey': 'lineItem__campaignadtarget'
          });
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

  getMetaData(id) {
    this.service.getgoalMetadata(id).subscribe(result => {
      if(result) {
        this.adServer = (result.filter(el => el.name === 'Ad Server')[0].value);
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
        this.metaData = result;
        this.metaDataLoaded = true;
        this.count = Object.keys(this.metaData).length;
      }
    },
    error => {this.metaData= [];
      this.count = 0;
    });
  }


  setElementCount(count) {
    this.count = count;
  }

  onExpandMetadata(event) {
    this.expandMetaData = event;
  }

  calculateMetadataTableWidth() {
    let width = 'pl-0 ';
    if (this.count >= 12 && this.count <= 14) {
      document.documentElement.style.setProperty('--cards-columns-count', '5');
      width += 'col-8';
    }
    else if (this.count >= 15 && this.count <= 17) {
      document.documentElement.style.setProperty('--cards-columns-count', '6');
      width += 'col-9';
    }
    else if (this.count >= 18 && this.count <= 20) {
      document.documentElement.style.setProperty('--cards-columns-count', '7');
      width += 'col-10';
    }
    else if (this.count >= 21 && this.count <= 23) {
      document.documentElement.style.setProperty('--cards-columns-count', '8');
      width += 'col-12';
    }

    return width;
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

  toggleRevenueReconcilation() {
    this.dataShare.toggleRevenueReconcilationPane({'isOpened': true, 'activeURL': this.router.url});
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