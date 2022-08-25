import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, forkJoin, Observable, of } from 'rxjs';
import { addDays, endOfMonth } from 'date-fns/esm';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-notch',
  templateUrl: './notch.component.html',
  styleUrls: ['./notch.component.scss']
})
export class NotchComponent implements OnInit {
  loaded = false;
  isTooltip = false;
  fillrateID: any;
  currencyFormat: string;
  decimalsFormat: number;
  clickabilityRoutes = ["/core","/channels"];
  campaigns: number;
  barData: any;
  graphData: any[];
  fillRate: number;
  todayRevenue: number;
  inventoryData: any;
  progressWidgetConfig = {
    name: 'Notch Revenue Progress',
    chart_type_name: 'Progress',
    colors: ['#37defc', '#19d27e', '#e9e9eb'],
    card_type_name: 'A2H',
    metrics: [{"key": "delivered_revenue", "name": "Delivered"}, {"key": "booked_revenue", "name": "Booked"}, {"key": "target", "name": "Target"}],
    chart_meta: { mini: true, height: '33px' }
  };
  graphWidgetConfig = {
    name: 'Notch Inventory Line',
    chart_type_name: 'Line',
    colors: ['#37defc', '#19d27e'],
    card_type_name: 'A2H',
    metrics: [{"key": "inventory", "name": "Inventory"}, {"key": "impressions", "name": "Impressions"}],
    chart_meta: { height: '250px', time_dimension: 'day' }
  };

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private service: ApiService,
    private mixpanelService: MixpanelService,
    private preference: PrefrencesService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private utils: UtilsService) { }

  ngOnInit(): void {
    this.preference.getPreferences().subscribe(result => {
      this.fillrateID = result.filter(el => el['name'] == 'top_bar_preference_config')?.[0]?.['value']?.['dimension_id_for_fill_rate'];
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
      this.decimalsFormat = result.filter(el => el['name'] == 'decimals_locale')[0]['value'];
    });
    this.service.getComponentConfig('Notch').subscribe(result => {
      this.getData();
    });
  }

  getData() {
    this.startTime = new Date().getTime();
    let apiArray: Observable<any>[] = [];
    let today = this.formatParamDate(new Date());
    apiArray.push(this.service.getBaseURL('core/campaign/count/?created_date__date=' + today).pipe(catchError(error => of(0))));
    let params1 = {
      'report_parameters': {
        'date_range': {
          'start_date': this.formatParamDate(new Date()),
          'end_date': this.formatParamDate(endOfMonth(new Date()))
        },
        'dimensions': [],
        'metrics': ['delivered_revenue', 'booked_revenue', 'target'],
        'dimension_filters': []
      }
    };
    apiArray.push(this.service.postBaseURL('core/salesMonthlyMetrics/metrics/', params1)
    .pipe(catchError(error => of([params1.report_parameters.metrics.reduce((a, v) => ({ ...a, [v + '__sum']: 0}), {})]))));
    let params2 = {
      'report_parameters': {
        'date_range': {
          'start_date': this.formatParamDate(addDays(new Date(), -7)),
          'end_date': this.formatParamDate(addDays(new Date(), -1))
        },
        'dimensions': [],
        'metrics': ['inventory', 'impressions'],
        'dimension_filters': [],
        'time_dimension': 'day'
      }
    };
    apiArray.push(this.service.postBaseURL('core/dailyMetrics/metrics/', params2).pipe(catchError(error => of([]))));
    let params3 = {
      'report_parameters': {
        'date_range': {
          'start_date': this.formatParamDate(new Date()),
          'end_date': this.formatParamDate(endOfMonth(new Date()))
        },
        'dimensions': [],
        'metrics': ['fillRate'],
        'dimension_filters': [{
          'filters': [
            (this.fillrateID ? {
            'field': 'dimension_id',
            'include': true,
            'operator_string': '=',
            'value': this.fillrateID
            } : {
              'field': 'dimension__isnull',
              'include': true,
              'operator_string': '=',
              'value': true
            })
          ]
        }]
      }
    };
    apiArray.push(this.service.postBaseURL('core/independentMetrics/metrics/', params3)
    .pipe(catchError(error => of([{[params3.report_parameters.metrics[0] + '__sum']: 0}]))));
    let params4 = {
      'report_parameters': {
        'date_range': {
          'start_date': this.formatParamDate(new Date()),
          'end_date': this.formatParamDate(new Date())
        },
        'dimensions': [],
        'metrics': ['incomingBookedRevenue'],
        'dimension_filters': []
      }
    };
    apiArray.push(this.service.postBaseURL('core/goalDeliveryMetrics/metrics/', params4)
    .pipe(catchError(error => of([{[params4.report_parameters.metrics[0] + '__sum']: 0}]))));
    let params5 = {
      'report_parameters': {
        'date_range': {
          'start_date': this.formatParamDate(new Date()),
          'end_date': this.formatParamDate(endOfMonth(new Date()))
        },
        'dimensions': [],
        'metrics': ['inventory', 'impressions'],
        'dimension_filters': []
      }
    };
    apiArray.push(this.service.postBaseURL('core/dailyMetrics/metrics/', params5)
    .pipe(catchError(error => of([params5.report_parameters.metrics.reduce((a, v) => ({ ...a, [v + '__sum']: 0}), {})]))));
    forkJoin(apiArray).subscribe(results => {
      this.campaigns = results[0];
      this.barData = results[1];
      this.graphData = [];
      // for 
      this.fillRate = results[3][0][params3.report_parameters.metrics[0] + '__sum'];
      this.todayRevenue = results[4][0][params4.report_parameters.metrics[0] + '__sum'];
      this.inventoryData = results[5][0];
      console.log(results);
      this.loaded = true;
      this.cdr.detectChanges();
    });
  }

  formatParamDate(date: Date) {
    return new Date(date.getTime() - date.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
  }
  
  clickAbiltyOnCampaign() {
    let index = this.clickabilityRoutes.findIndex(ele => ele === this.router.url);
    return index != -1;
  }
  
  getDynamicTab() {
    this.service.getWidgetTabConfigurations('new_campaigns_today').subscribe(config => {
      if (config.results.length > 0) {
        this.utils.addEntityTab(config.results[0]);
      }
    });
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Sticky Header Widget', false, this.startTime, this.endTime);
  }
}
