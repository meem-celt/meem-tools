import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { FormatCurrencyPipe } from 'src/app/_pipes/FormatCurreny/format-currency.pipe';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-revenue-drill-down',
  templateUrl: './revenue-drill-down.component.html',
  styleUrls: ['./revenue-drill-down.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'd-flex container-fluid'
  }
})
export class RevenueDrillDownComponent implements OnInit {
  page = DatatableConfig.REVENUE_DRILLDOWN;
  summaryData;
  revenueReconciledHeader = {};
  pipelineData;
  datatableFilterParams = {};
  expandTableView = false;
  currencyPrefix: string = '';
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
      value: 'raw_revenue__sum'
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
      label: 'In-System Booked',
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
      this.preferences.getPreferences().subscribe(result => {
        const currency_index = result.findIndex(x => x['name'] ==="currency");
        if(result[currency_index]) {
            this.currencyPrefix = result[currency_index]['value'];
        }
      });
    }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'revenueDrillDown', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({ type: this.title, label: this.title, url: this.router.url });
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
          this.service.getCurrentUserInfo().subscribe({ next: res => {
            if (res && res.id) {
              this.datatableFilterParams = event;
              this.datatableFilterParams['orgId'] = res.id;
              this.getRevenueSummaryData(this.datatableFilterParams);
            }
          }, error: err => {
            if (err) {
              this.datatableFilterParams = event;
              this.datatableFilterParams['orgId'] = '';
              this.getRevenueSummaryData(this.datatableFilterParams);
            }
          }});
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
        title: `Revenue (in ${this.currencyPrefix}) `,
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
            "raw_revenue",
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
            "translated_revenue"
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
        this.summaryData = res.length > [0] ? res[0] : { "impressions__sum": null, "inventory__sum": null, "raw_revenue__sum": null };
      })

      this.service.getProgrammaticDeliveryDataMetrics(submissionParamsForPipeline, newParams).subscribe(res => {
        this.pipelineData = res.length > 0 && res[0]['translated_revenue__sum'] ? (res[0]['translated_revenue__sum']).toString() : '0';
      })
    }
  }

  toggleView(event: boolean) {
    this.expandTableView = event;
    this.dataShare.togglDataTableExpanded(event);
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Revenue Drilldown', false, this.startTime, this.endTime);
  }
}
