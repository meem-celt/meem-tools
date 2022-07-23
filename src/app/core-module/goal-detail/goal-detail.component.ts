import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-goal-detail',
  templateUrl: './goal-detail.component.html',
  styleUrls: ['./goal-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [titleLoadingAnimation],
  host: {
    class:'d-flex container-fluid'
 } 
})
export class GoalDetailComponent implements OnInit {
  @ViewChild('title', { static: false }) title: ElementRef;
  goalDetails;
  expandDeliveryStatus = false;
  goalId;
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
  adServer;
  isTargeting;
  metaDataConfig = {
    templateRows: 3,
    isDetailPage: true,
    mixPanelExpanded: false
  };
  loaded = false;
  routeSubscription: Subscription;
  
  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private route: ActivatedRoute, private router: Router, private dataShare: DataShareService, 
    private cdr: ChangeDetectorRef, private breadcrumbService: BreadcrumbService, 
    private pageConfig : PageComponentActionsService) { }

  ngOnInit() {
    this.routeSubscription = this.route.params.subscribe(params => {
      this.goalId = params['id'];
    });
  }

  onExpandDeliveryStatus(event) {
    this.expandDeliveryStatus = event;
  }

  expandView() {
    this.expand = !this.expand;
  }

  getBaseData(result: any) {
    this.leadData = result;
    this.leadData?.current_user_permission ? this.dataShare.setPermission(this.leadData.current_user_permission) : '';
    this.loaded = true;
    this.leadOptionsCount = result['goalOptions'].length;
    this.adServer = result['server']['name'];
    this.campainId = result.campaign.id;
    this.goalDetails = {
      'id': result['id'],
      'name': result['name'],
    };
    this.goalTargeingData = result['targetingJSON'];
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
    }, () => {
      this.cdr.detectChanges();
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
        this.breadcrumbService.addBreadcrumb({ type: 'Goal Detail', label: this.goalDetails.name, url: this.router.url });
      }, 300);
    }
  }

  onExpandMetadata(event) {
    this.expandMetaData = event;
  }
  
  valueChangeDetect(event: any) {
    if (event) {
      this.goalTargeingData = event['targetingJSON'];
    }
  }

  ngOnDestroy() {
    this.routeSubscription.unsubscribe();
  }
}
