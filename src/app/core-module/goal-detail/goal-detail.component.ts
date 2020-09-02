import { Component, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-goal-detail',
  templateUrl: './goal-detail.component.html',
  styleUrls: ['./goal-detail.component.scss']
})
export class GoalDetailComponent implements OnInit {
  goalDetails;
  metaData = {};
  count;
  expandDeliveryStatus = false;
  goalId;
  counter;
  header;
  lineItemId;
  campainId;
  leadDetailId;
  lineItemData;
  end = 3;
  leadOptionsCount: number;
  expand = false;
  expandTableView = false;
  page = 'goalTargeting';
  goalTargeingData;
  revenueReconcilationToggle: boolean;
  goalDetailInfo: any;
  contextualPageName: string;
  constructor(private service: ApiService, private route: ActivatedRoute, private datePipe: FormatDatePipe, private dataShare: DataShareService, private router: Router) { 
    this.dataShare.getRevenueReconcilationPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
         this.revenueReconcilationToggle = result['isOpened'];
      }
    });
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.goalId = params['id'];
    });
    this.service.getGoalDeliveryDataById(this.goalId)
      .subscribe((result: any) => {
        this.goalDetails = result;
        this.dataShare.setStickyHeaderTitle(this.goalDetails.name);
        this.dataShare.toggleEditPencilTopHeaderState(true);
        this.lineItemId = result.lineItem.id;
        this.campainId = result.campaign.id;
        this.metaData['start-end'] = { 'value': this.datePipe.transform(this.goalDetails.startDate) + '-' + this.datePipe.transform(this.goalDetails.endDate) };
        this.metaData['goal type'] = { 'value': this.goalDetails.environmentType.name };
        this.metaData['quantity'] = { 'value': this.goalDetails.quantity };
        this.metaData['quantity type'] = { 'value': this.goalDetails.goalLimitType.name };
        this.metaData['associations'] = { 'value': 'icon' };
        this.metaData['cost type'] = { 'value': this.goalDetails.revenueType.name };
        this.metaData['rate (inr)'] = { 'value': this.goalDetails.rate };
        this.metaData['metric'] = { 'value': this.goalDetails.metric.name };

        this.getData();
        this.counter = '1';
        this.header = 'Summary';
        this.count = Object.keys(this.metaData).length;
      });

      this.getGoalTargetingData();
  }

  onExpandDeliveryStatus(event) {
    this.expandDeliveryStatus = event;
  }
  expandView() {
    this.expand = !this.expand;
  }

  getData() {
    this.service.getLeadCaptionData(this.campainId).subscribe(result => {
      this.lineItemData = result;
      this.goalDetailInfo = { 'page': 'goalDetail', 'id': this.goalId };
      if (!result.leadOptions.value) {
        this.lineItemData.leadOptions.value = "";
      }
      else {
        this.lineItemData.leadOptions.value = JSON.parse(result.leadOptions.value.replace(/'/g, '"'));
      }
      this.leadOptionsCount = result.leadOptions.value.length;
    });
  }

  getGoalTargetingData() {
    this.service.getGoalTargetingData(this.goalId).subscribe(result => {
      this.goalTargeingData = result;
    });
  }
  
  toggleView($event) {

  }

  toggleRevenueReconcilation() {
    this.dataShare.toggleRevenueReconcilationPane({'isOpened': true, 'activeURL': this.router.url});
  }
}
