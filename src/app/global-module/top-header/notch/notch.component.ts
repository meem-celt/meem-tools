import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, forkJoin, Observable, of } from 'rxjs';
import { addDays, startOfMonth, endOfMonth } from 'date-fns/esm';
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
  revenueWidgetConfig: any;
  inventoryImpressionWidgetConfig: any;
  inventoryConfig: any;
  impressionConfig: any;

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
          'start_date': this.formatParamDate(startOfMonth(new Date())),
          'end_date': this.formatParamDate(endOfMonth(new Date()))
        },
        'dimensions': [],
        'metrics': ['delivered_revenue', 'booked_revenue', 'target'],
        'dimension_filters': []
      }
    };
    // let params1 = {
    //   'report_parameters': {
    //     'date_range': {
    //       'start_date': this.formatParamDate(addDays(new Date(), -6)),
    //       'end_date': this.formatParamDate(new Date())
    //     },
    //     'dimensions': [],
    //     'metrics': ['delivered_revenue', 'booked_revenue', 'target'],
    //     'dimension_filters': [{
    //       'filters': [
    //         {
    //           'field': 'created_date__range',
    //           'include': true,
    //           'operator_string': '=',
    //           'value': [this.formatParamDate(startOfMonth(new Date())), this.formatParamDate(endOfMonth(new Date()))]
    //         }
    //       ]
    //     }]
    //   }
    // };
    apiArray.push(this.service.postBaseURL('core/salesMonthlyMetrics/metrics/', params1)
    .pipe(catchError(error => of([params1.report_parameters.metrics.reduce((a, v) => ({ ...a, [v + '__sum']: 0}), {})]))));
    let params2 = {
      'report_parameters': {
        'date_range': {
          'start_date': this.formatParamDate(addDays(new Date(), -6)),
          'end_date': this.formatParamDate(new Date())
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
          'start_date': this.formatParamDate(startOfMonth(new Date())),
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
          'start_date': this.formatParamDate(addDays(new Date(), -6)),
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
          'start_date': this.formatParamDate(startOfMonth(new Date())),
          'end_date': this.formatParamDate(endOfMonth(new Date()))
        },
        'dimensions': [],
        'metrics': ['inventory', 'impressions'],
        'dimension_filters': []
      }
    };
    apiArray.push(this.service.postBaseURL('core/dailyMetrics/metrics/', params5)
    .pipe(catchError(error => of([params5.report_parameters.metrics.reduce((a, v) => ({ ...a, [v + '__sum']: 0}), {})]))));
    apiArray.push(this.service.getWidget('Notch Revenue Progress'));
    apiArray.push(this.service.getWidget('Notch Inventory and Impression Line'));
    apiArray.push(this.service.getWidget('Notch Mini Inventory Line'));
    apiArray.push(this.service.getWidget('Notch Mini Impression Line'));
    forkJoin(apiArray).subscribe(results => {
      this.campaigns = results[0];
      this.barData = results[1];
      this.graphData = [];
      for (let i = 0; i < 7; i++) {
        let index = results[2].findIndex(el => el.day == this.formatParamDate(addDays(new Date(), (-6 + i))));
        if (index > -1) {
          this.graphData.push(results[2][index]);
        } else {
          let data = {
            day: this.formatParamDate(addDays(new Date(), (-6 + i)))
          };
          for (let j = 0; j < params2.report_parameters.metrics.length; j++) {
            data[params2.report_parameters.metrics[j] + '__sum'] = 0;
          }
          this.graphData.push(data);
        }
      }
      this.revenueWidgetConfig = results[6]['results'][0];
      this.inventoryImpressionWidgetConfig = results[7]['results'][0];
      this.inventoryConfig = results[8]['results'][0];
      this.impressionConfig = results[9]['results'][0];
      this.inventoryImpressionWidgetConfig.chart_meta['start_date'] = addDays(new Date(), -6);
      this.inventoryImpressionWidgetConfig.chart_meta['end_date'] = new Date();
      this.inventoryConfig.chart_meta['start_date'] = addDays(new Date(), -6);
      this.inventoryConfig.chart_meta['end_date'] = new Date();
      this.impressionConfig.chart_meta['start_date'] = addDays(new Date(), -6);
      this.impressionConfig.chart_meta['end_date'] = new Date();
      this.fillRate = results[3][0][params3.report_parameters.metrics[0] + '__sum'];
      this.todayRevenue = results[4][0][params4.report_parameters.metrics[0] + '__sum'];
      this.inventoryData = results[5][0];
      this.loaded = true;
      this.cdr.detectChanges();
    });
  }

  formatParamDate(date: Date) {
    return new Date(date.getTime() - date.getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
  }
  
  getDynamicTab() {
    this.service.getWidgetTabConfigurations('new_campaigns_today').subscribe(config => {
      if (config.results.length > 0) {
        this.utils.addEntityTab(config.results[0]);
      }
    });
  }
  
  get clickAbiltyOnCampaign() {
    let index = this.clickabilityRoutes.findIndex(ele => ele === this.router.url);
    return index != -1;
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Sticky Header Widget', false, this.startTime, this.endTime);
  }
}
