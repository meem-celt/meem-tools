import { Component, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormatDatePipe } from 'src/app/_pipes/formatDate/format-date.pipe';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';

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
  goalSummary;
  constructor(private service: ApiService, private route: ActivatedRoute, private router: Router, private datePipe: FormatDatePipe, private dataShare: DataShareService, private breadcrumbService: BreadcrumbService) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.goalId = params['id'];
    });
    this.service.getGoalDeliveryDataById(this.goalId)
      .subscribe((result: any) => {
        this.goalDetails = result;
        this.dataShare.setStickyHeaderTitle(this.goalDetails.name);
        this.breadcrumbService.addBreadcrumb({type: 'Goal Detail', label: this.goalDetails.name, url: this.router.url })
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
      this.getSummaryData();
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
      if (!result.leadOptions.value) {
        this.lineItemData.leadOptions.value = "";
      }
      else {
        this.lineItemData.leadOptions.value = JSON.parse(result.leadOptions.value.replace(/'/g, '"'));
      }
      this.leadOptionsCount = result.leadOptions.value.length;
    });
  }

  getSummaryData() {
    this.service.getGoalDetailSummary(this.goalId)
      .subscribe((result: any) => {
        if (result) {
          this.goalSummary = result;
        }
      })
  }
  
  valueChangeDetect(event) {
    if (event) {
      this.getSummaryData();
    }
  }
 
}
