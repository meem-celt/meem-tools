import { Component, OnInit } from '@angular/core';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { FormatCurrencyPipe } from 'src/app/_pipes/FormatCurreny/format-currency.pipe';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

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
  useCurrencyFormat: boolean = true;

  /* Inputs for Pipeline Revenue Breakdown Widget */
  pipelineWidgetHeight = 185;
  pipelineWidgetHeader = {
    title: 'Revenue Summary',
    subtitle: ''
  }
  widgetMappings = [];
  programmaticWidgetMappings = [
    {
      label: 'Revenue (in USD)',
      isMain: true,
      isBar: false,
      value: 'revenue_in_dollars__sum'
    },
    {
      label: 'Impressions',
      isMain: false,
      isBar: true,
      value: 'impressions__sum'
    },
    {
      label: 'Inventory',
      isMain: false,
      isBar: false,
      value: 'inventory__sum'
    },
  ]
  regularWidgetMappings = [
    {
      label: 'Net Delivered',
      isMain: false,
      isBar: true,
      value: 'total_delivered_revenue'
    },
    {
      label: 'Booked',
      isMain: false,
      isBar: false,
      value: 'total_booked_revenue'
    },
    {
      label: 'Projection',
      isMain: false,
      isBar: false,
      value: 'total_projection'
    },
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
      value: 'total_target'
    }
  ]

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private preferences: PrefrencesService, private service: ApiService, 
    private dataShare: DataShareService, private router: Router, 
    private breadcrumbService: BreadcrumbService, private mixpanelService: MixpanelService) {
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
        this.leadDetailInfo = { 'page': result['page'], 'id': result['id'], 'name': result['name'] };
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
        this.leadInfoAtGoalLevel = { 'name': result['name'], 'id': result['id'], 'leadName': result['leadName'], 'leadId': result['leadId'] };
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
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
    document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%,#181A27,#181A27)';
  }

  showProgrammaticTables(status) {
    if (status) {
      this.page = DatatableConfig.PROGRAMMATIC_DRILLDOWN;
    } else {
      this.page = DatatableConfig.REVENUE_DRILLDOWN;
      this.selectedPartners = [];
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
          }, err => {
            if (err) {
              this.datatableFilterParams = event;
              this.datatableFilterParams['orgId'] = '';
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
    // to detect changes in the array
    this.selectedPartners = [].concat(partners);
  }

  getRevenueSummaryData(params) {
    this.startTime = new Date().getTime();
    this.pipelineData = '';
    this.summaryData = {};

    if (this.page === DatatableConfig.REVENUE_DRILLDOWN) {
      this.useCurrencyFormat = true;
      this.widgetMappings = this.regularWidgetMappings;
      this.revenueReconciledHeader = {
        title: 'Revenue',
        subtitle: 'Net Delivered'
      }
      this.service.getdrillDownTotal(this.service.toQueryParams(params)).subscribe(res => {
        this.summaryData = res;
        this.pipelineData = (res.total_delivered_revenue).toString();
        this.endTime = new Date().getTime();
        this.mixpanelWidgetEvent();
      });
    } else {
      this.useCurrencyFormat = false;
      this.widgetMappings = this.programmaticWidgetMappings;

      const formatCurrencyPipe = new FormatCurrencyPipe(this.preferences);

      this.revenueReconciledHeader = {
        title: `Revenue (in ${formatCurrencyPipe.transform(" ")}) `,
        subtitle: params['partner__name'] ? params['partner__name'].length > 1 ? `${params['partner__name'][0]} + ${params['partner__name'].length - 1} partners selected` : params['partner__name'] : 'Overall'
      }

      let submissionParams = {
        "report_parameters": {
          "date_range": {
            "start_date": params['date__range'].split(',')[0],
            "end_date": params['date__range'].split(',')[1]
          },
          "metrics": [
            "impressions",
            "inventory",
            "revenue_in_dollars",
          ]
        }
      }

      let submissionParamsForPipeline = {
        "report_parameters": {
          "date_range": {
            "start_date": params['date__range'].split(',')[0],
            "end_date": params['date__range'].split(',')[1]
          },
          "metrics": [
            "revenue"
          ]
        }
      }

      let partnerFilters = [];

      if (params['partner__name'] && params['partner__name'].length > 0) {
        params['partner__name'].forEach(partner => {
          let filter = {
            'field': 'partner__name',
            'value': partner,
            'operator_string': '=',
            'include': true
          }
          partnerFilters.push(filter);
        })
  
        submissionParams['report_parameters']['dimension_filters'] = [{
          'filters': partnerFilters,
          'operator_string': 'or'
        }];

        submissionParamsForPipeline['report_parameters']['dimension_filters'] = [{
          'filters': partnerFilters,
          'operator_string': 'or'
        }];
      }

      let newParams = { ...params };
      delete newParams['date__range'];

      this.service.getProgrammaticDeliveryDataMetrics(submissionParams, newParams).subscribe(res => {
        this.summaryData = res.length > [0] ? res[0] : { "impressions__sum": null, "inventory__sum": null, "revenue_in_dollars__sum": null };
      })

      this.service.getProgrammaticDeliveryDataMetrics(submissionParamsForPipeline, newParams).subscribe(res => {
        this.pipelineData = res.length > 0 && res[0]['revenue__sum'] ? (res[0]['revenue__sum']).toString() : '0';
      })
    }
  }

  toggleView(event) {
    this.expandTableView = event;
    this.dataShare.togglDataTableExpanded(event);
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Revenue Drilldown', false, this.startTime, this.endTime);
  }

  ngOnDestroy() {
    document.getElementsByTagName('body')[0].style.backgroundColor = 'radial-gradient(circle at 100% 100%,#2B2E43,#181A27)';
  }
}
