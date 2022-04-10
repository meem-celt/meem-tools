import { Component, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { ApiService } from '../../_services/api.service';
import { IChartistData, IPieChartOptions } from 'chartist';
import { ChartType } from 'ng-chartist';
import ChartistFillDonut from 'chartist-plugin-fill-donut';
import { PrefrencesService } from '../../_services/preferences.service';
import { NumberFormat } from '../../_utility/NumberFormat';
import { Utility } from '../../_helper/utils';
import { toDate, startOfMonth, startOfYear } from 'date-fns';
import { MixpanelService } from '../../_services/mixpanel.service';

@Component({
  selector: 'app-inventory-widget',
  templateUrl: './inventory-widget.component.html',
  styleUrls: ['./inventory-widget.component.scss'],
  animations: [topHalfLoadingAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InventoryWidgetComponent {
  type: ChartType = 'Pie';
  resultArrived: boolean = false;
  resultEmpty: boolean = false;
  initialLoad: boolean = false;
  currencyFormat: string;

  unfilled__sum = '0';
  impressions__sum = '0';
  inventory__sum = '0';
  unconverted_code_serves__sum = '0';
  params = {
    'report_parameters': {
      'date_range': {
        'start_date': '',
        'end_date': ''
      },
      'metrics': [
        'inventory',
        'unfilled',
        'impressions',
        'unconverted_code_serves'
      ]
    }
  }

  inventoryWidgetData: IChartistData = { series: [], labels: [] };
  inventoryWidgetOptions: IPieChartOptions = {
    showLabel: false,
    donut: true,
    height: '114px',
    donutWidth: 12,
    donutSolid: true,
    plugins: [

    ],
  };

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService, private preference: PrefrencesService,
    private mixpanelService: MixpanelService, private cdr: ChangeDetectorRef) {
    this.changeDateRange(false);
    this.getData();
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }

  changeDateRange(isYearly) {
    if (isYearly) {
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfYear(new Date()))).split('T')[0];
    } else {
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];
    }
    this.getData();
  }

  getData() {
    this.startTime = new Date().getTime();
    this.resultArrived = false;
    this.inventoryWidgetData.series = [];
    this.inventoryWidgetData.labels = [];
    this.apiService.getInventoryWidgetMetrics(this.params).subscribe(result => {
      setTimeout(() => {
      // Check for result
      if (Array.isArray(result) && result.length === 0) {
        this.resultEmpty = true;
      } else {
        if (typeof result === "object" && !Array.isArray(result) && result !== null) {
          result = [result];
        }
        result = result[0];
        let pieChartData = [];
        if (result.impressions__sum && parseInt(result.impressions__sum) != 0) {
          pieChartData.push({ 'name': 'filled inventory', 'data': result.impressions__sum, 'className': 'purpley' });
        }
        if (result.unconverted_code_serves__sum && parseInt(result.unconverted_code_serves__sum) != 0) {
          pieChartData.push({ 'name': 'unconverted code serves', 'data': result.unconverted_code_serves__sum, 'className': 'ash-gray' });
        }
        if (result.unfilled__sum && parseInt(result.unfilled__sum) != 0) {
          pieChartData.push({ 'name': 'unfilled inventory', 'data': result.unfilled__sum, 'className': 'barbie-pink' });
        }
        this.inventoryWidgetData.series = pieChartData;
        this.impressions__sum = result.impressions__sum;
        this.unfilled__sum = result.unfilled__sum;
        this.unconverted_code_serves__sum = result.unconverted_code_serves__sum
        this.inventory__sum = result.inventory__sum;
  
        /* Number Formatting */
        let max = Math.max.apply(null, [this.inventory__sum, this.unfilled__sum, this.impressions__sum, this.unconverted_code_serves__sum]);
        max = NumberFormat.nFormatter(max, 2, 'en-US');
        this.inventory__sum = Number(NumberFormat.nFormatter(this.inventory__sum, 2, 'en-US', max.si)) + ' ' + max.symbol;
        this.unfilled__sum = Number(NumberFormat.nFormatter(this.unfilled__sum, 2, 'en-US', max.si)) + ' ' + max.symbol;
        this.unconverted_code_serves__sum = Number(NumberFormat.nFormatter(this.unconverted_code_serves__sum, 2, 'en-US', max.si)) + ' ' + max.symbol;
        this.impressions__sum = Number(NumberFormat.nFormatter(this.impressions__sum, 2, 'en-US', max.si)) + ' ' + max.symbol;
  
        /* Set the middle text */
        let centerText = ChartistFillDonut({
          items: [
            {
              content: '<h5 class="t-18 w-color">' + this.inventory__sum + '</h5>'
            }]
        })
        this.inventoryWidgetOptions.plugins.push(centerText);
  
        this.resultEmpty = false;
      }
      this.resultArrived = true;
      this.initialLoad = true;
      this.cdr.detectChanges();
      }, 500);
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    })
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Inventory', false, this.startTime, this.endTime);
  }
}