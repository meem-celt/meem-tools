import { Component, OnInit } from '@angular/core';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { subMonths, format, startOfMonth, endOfMonth } from 'date-fns';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';

@Component({
  selector: 'app-revenue-drill-down',
  templateUrl: './revenue-drill-down.component.html',
  styleUrls: ['./revenue-drill-down.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class RevenueDrillDownComponent implements OnInit {
  page = DatatableConfig.REVENUE_DRILLDOWN;
  summaryData;
  revenueReconciledHeader = {};
  revenueReconciledData;
  pipelineData;
  datatableFilterParams = {};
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
  title = 'Revenue Drill-down';

  /* Inputs for loop value on tabs */
  selectedPartners;

  /* Inputs for Pipeline Revenue Breakdown Widget */
  pipelineWidgetHeight = 185;
  pipelineWidgetHeader = {
    title: 'Revenue Summary',
    subtitle: ''
  }
  widgetMappings = [];
  programmaticWidgetMappings = [
    {
      label: 'Pipeline',
      isMain: true,
      isBar: false,
      value: 'total_pipeline'
    },
    {
      label: 'Target',
      isMain: false,
      isBar: false,
      value: 'total_sales_booked'
    },
    {
      label: 'Delivered',
      isMain: false,
      isBar: true,
      value: 'total_delivered_revenue'
    }
  ]
  regularWidgetMappings = [
    {
      label: 'Pipeline',
      isMain: true,
      isBar: false,
      value: 'total_pipeline'
    },
    {
      label: 'Booked',
      isMain: false,
      isBar: false,
      value: 'total_booked_revenue'
    },
    {
      label: 'Target',
      isMain: false,
      isBar: false,
      value: 'total_sales_booked'
    },
    {
      label: 'Projection',
      isMain: false,
      isBar: false,
      value: 'total_projection'
    },
    {
      label: 'Delivered',
      isMain: false,
      isBar: true,
      value: 'total_delivered_revenue'
    }
  ]


  constructor(private service: ApiService, private dataShare: DataShareService, private router: Router, private breadcrumbService: BreadcrumbService) {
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
    this.dataShare.setStickyHeaderTitle({ 'page': 'revenueDrillDown', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({ type: this.title, label: this.title, url: this.router.url });
    document.documentElement.style.setProperty('--backgroundImageHeight', "60vh");
    document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%,#181A27,#181A27)';
  }

  showProgrammaticTables(status) {
    if (status) {
      this.page = DatatableConfig.PROGRAMMATIC_DRILLDOWN;
    } else {
      this.page = DatatableConfig.REVENUE_DRILLDOWN;
      this.selectedPartners = undefined;
    }
  }

  valueChangeDetect(event) {
    if (event) {
      if (this.page === DatatableConfig.REVENUE_DRILLDOWN) {
        if (Object.keys(event).includes('orgId')) {
          this.datatableFilterParams = event;
          this.getRevenueSummaryData(this.datatableFilterParams);
        } else {
          this.service.getCurrentUserInfo().subscribe(res => {
            if (res && res.id) {
              this.datatableFilterParams = event;
              this.datatableFilterParams['orgId'] = res.id;
              this.getRevenueSummaryData(this.datatableFilterParams);
            }
          });
        }
      } else {
        this.datatableFilterParams = event;
        this.getRevenueSummaryData(this.datatableFilterParams);
      }
    }
  }

  setSelectedPartners(partners) {
    this.selectedPartners = partners;
  }

  getRevenueSummaryData(params) {
    this.pipelineData = '';
    this.summaryData = {};

    if (this.page === DatatableConfig.REVENUE_DRILLDOWN) {
      this.widgetMappings = this.regularWidgetMappings;
      this.revenueReconciledHeader = {
        title: 'Revenue',
        subtitle: 'Delivered'
      }
      this.service.getdrillDownTotal(this.service.toQueryParams(params)).subscribe(res => {
        this.summaryData = res;
        this.pipelineData = (res.total_delivered_revenue).toString();
      });
    } else {
      this.widgetMappings = this.programmaticWidgetMappings;
      this.revenueReconciledHeader = {
        title: 'Total Impressions',
        subtitle: params['partner__name'] ? params['partner__name'] : 'Overall'
      }

      let submissionParams = {
        "report_parameters": {
          "date_range": {
            "start_date": params['date__range'].split(',')[0],
            "end_date": params['date__range'].split(',')[1]
          },
          "dimensions": params['partner__name'] ? ['partner__name'] : [],
          "metrics": ["impressions"]
        }
      }

      let breakdownWidgetParams = {
        "startDate": params['date__range'].split(',')[0],
        "endDate": params['date__range'].split(',')[1]
      }


      this.service.getProgrammaticDeliveryDataMetrics(submissionParams).subscribe(res => {
        if (params['partner__name']) {
          this.pipelineData = res.length > 0 ? res.find(item => item['partner__name'] === params['partner__name'])['impressions__sum'] : '0';
        } else {
          this.pipelineData = res[0]['impressions__sum'] ? (res[0]['impressions__sum']).toString() : '0';
        }
      })

      this.service.getdrillDownTotal(this.service.toQueryParams(breakdownWidgetParams)).subscribe(res => {
        this.summaryData = res;
      });
    }
  }

  ngOnDestroy() {
    document.getElementsByTagName('body')[0].style.backgroundColor = 'radial-gradient(circle at 100% 100%,#2B2E43,#181A27)';
  }

  toggleView(event) {
    this.expandTableView = event;
    this.dataShare.togglDataTableExpanded(event);
  }
}
