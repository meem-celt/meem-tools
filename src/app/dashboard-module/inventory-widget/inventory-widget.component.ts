import { Component, OnInit } from '@angular/core';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { ApiService } from '../../_services/api.service';
import {
  IChartistData,
  IPieChartOptions,
} from 'chartist';
import { ChartType } from 'ng-chartist';
import ChartistFillDonut from 'chartist-plugin-fill-donut';
import { PrefrencesService } from '../../_services/preferences.service';
import { NumberFormat } from '../../_utility/NumberFormat';
import { Utility } from '../../_helper/utils';
import { toDate, startOfMonth, startOfYear } from 'date-fns';

@Component({
  selector: 'app-inventory-widget',
  templateUrl: './inventory-widget.component.html',
  styleUrls: ['./inventory-widget.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class InventoryWidgetComponent implements OnInit {

  type: ChartType = 'Pie';
  resultArrived: boolean = false;
  resultEmpty: boolean = false;
  initialLoad: boolean = false;
  currencyFormat: string;

  inventory__sum = '0';
  unfilled__sum = '0';
  total__sum = '0';
  params = {
    'report_parameters': {
      'date_range': {
        'start_date': '',
        'end_date': ''
      },
      'metrics': [
        'inventory',
        'unfilled'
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

  constructor(private apiService: ApiService, private preference: PrefrencesService) {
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
        this.inventoryWidgetData.series = [
          { 'name': 'filled inventory', data: result.inventory__sum },
          { 'name': 'unfilled inventory', data: result.unfilled__sum }
        ]
        this.inventory__sum = result.inventory__sum;
        this.unfilled__sum = result.unfilled__sum;
        this.total__sum = this.inventory__sum + this.unfilled__sum;
  
        /* Number Formatting */
        let max = Math.max.apply(null, [this.inventory__sum, this.unfilled__sum, this.total__sum]);
        max = NumberFormat.nFormatter(max, 2, 'en-US');
        this.inventory__sum = Number(NumberFormat.nFormatter(this.inventory__sum, 2, 'en-US', max.si)) + ' ' + max.symbol;
        this.unfilled__sum = Number(NumberFormat.nFormatter(this.unfilled__sum, 2, 'en-US', max.si)) + ' ' + max.symbol;
        this.total__sum = Number(NumberFormat.nFormatter(this.total__sum, 2, 'en-US', max.si)) + ' ' + max.symbol;
  
        /* Set the middle text */
        let centerText = ChartistFillDonut({
          items: [
            {
              content: '<h5 class="t-20 w-color">' + this.total__sum + '</h5>'
            }]
        })
        this.inventoryWidgetOptions.plugins.push(centerText);
  
        this.resultEmpty = false;
      }
      this.resultArrived = true;
      this.initialLoad = true;
      }, 500);
    })
  }

  ngOnInit() { }
}