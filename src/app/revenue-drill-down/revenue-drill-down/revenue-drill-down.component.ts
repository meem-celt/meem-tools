import { Component, OnInit } from '@angular/core';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { subMonths, format, startOfMonth, endOfMonth } from 'date-fns';

@Component({
  selector: 'app-revenue-drill-down',
  templateUrl: './revenue-drill-down.component.html',
  styleUrls: ['./revenue-drill-down.component.scss'],
  host: {
    class:'row col mx-0 flex-column align-content-center '
  }
})
export class RevenueDrillDownComponent implements OnInit {
  page = DatatableConfig.REVENUE_DRILLDOWN;
  summaryData;
  revenueReconciledData;
  pipelineData = '';
  datatableFilterParams = { startDate: format((new Date()), 'yyyy-MM-dd'), endDate: format((new Date()), 'yyyy-MM-dd'), dimension_id: 1, orgId: 16, regionIds: [5] };
  revenueReconcilationToggle: boolean;
  revenueReconcilationEditToggle: boolean;
  lineItemClickId: number;
  goalClickId: number;
  lineItemPaneToggle: boolean;
  editButtonToggle: boolean;
  goalPaneToggle: boolean;
  leadDetailInfo: any;
  leadInfoAtGoalLevel: any;
  contextualPageName: string;
  goalClickName: String;
  reconEditTab;
  reconTab;
  expandTableView = false;


  constructor(private service: ApiService, private dataShare: DataShareService, private router: Router, ) {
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
        this.leadDetailInfo = { 'page': result['page'], 'id': result['id'], 'name': result['name'] };
      }
    });

    this.dataShare.getRevenueReconcilationEditPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.revenueReconcilationEditToggle = result['isOpened'];
        this.goalClickName = result['name'];
        this.reconEditTab = result['tab'];
        this.leadInfoAtGoalLevel = { 'name': result['name'], 'id': result['id'], 'leadName': result['leadName'], 'leadId': result['leadId'] };
        if (!result['isOpened']) {
          this.goalClickName = '';
          this.reconEditTab = '';
          this.leadInfoAtGoalLevel = {};
        }
      }
      if (result['id']) {
        this.goalClickId = result['id'].toString();
      }
    });
  }

  ngOnInit(): void {
    // const defaultmonthRange = [new Date(new Date().getFullYear(), new Date().getMonth(), 1), new Date()];
    // console.log(defaultmonthRange[0]);
    // console.log(defaultmonthRange[1])
    // this.datatableFilterParams['startDate'] = `${monthRange} - ${monthRange}`;
    this.dataShare.setStickyHeaderTitle({ 'ellipsesText': 'Revenue Drill-down', 'tooltipText': 'Revenue Drill-down' });
    this.getRevenueSummaryData(this.datatableFilterParams);
    document.documentElement.style.setProperty('--backgroundImageHeight', "60vh");
    document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%,#181A27,#181A27)';
  }

  valueChangeDetect(event) {
    if (event) {
      this.datatableFilterParams = event;
      this.getRevenueSummaryData(this.datatableFilterParams);
    }
  }

  getRevenueSummaryData(params) {
    this.pipelineData = '';
    this.service.getdrillDownTotal(this.service.toQueryParams(params)).subscribe(res => {
      this.summaryData = res;
      this.pipelineData = res.total_delivered_revenue;
    });
  }

  ngOnDestroy() {
    document.getElementsByTagName('body')[0].style.backgroundColor = 'radial-gradient(circle at 100% 100%,#2B2E43,#181A27)';
  }

  toggleView(event) {
    this.expandTableView = event;
  }
}
