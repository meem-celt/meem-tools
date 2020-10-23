import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../_services/api.service';
import { PrefrencesService } from '../../_services/preferences.service';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { NumberFormat } from '../../_utility/NumberFormat';
import { Utility } from '../../_helper/utils';
import { toDate, startOfMonth } from 'date-fns';

@Component({
  selector: 'app-revenue-pipeline-chart',
  templateUrl: './revenue-pipeline-chart.component.html',
  styleUrls: ['./revenue-pipeline-chart.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class RevenuePipelineChartComponent implements OnInit {

  initialLoad: boolean = false;
  resultEmpty: boolean = false;
  resultData = {
    'projection__sum': '',
    'pipeline__sum': '',
    'target__sum': '',
    'bookedRevenue__sum': ''
  };
  today = new Date();
  screenWidth: number;
  currencyFormat: string;
  barData = {
    'target': 0,
    'booked': 0,
    'pipeline': 0,
    'projection': 0
  }

  params = {
    "report_parameters": {
      "date_range": {
        "start_date": '',
        "end_date": ''
      },
      "dimensions": [
      ],
      "metrics": [
        "bookedRevenue",
        "pipeline",
        "target"
      ]
    }
  }

  constructor(private service: ApiService, private preference: PrefrencesService) {
    // Set start and end dates
    this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfMonth(new Date()))).split('T')[0];
    this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
    
    this.screenWidth = window.screen.width;
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });

    this.getData();
  }

  getWidth() {
    const data = {
      'target': this.resultData['target__sum'],
      'booked': this.resultData['bookedRevenue__sum'],
      'pipeline': this.resultData['pipeline__sum'],
      'projection': this.resultData['projection__sum']
    }
    let max = 0;
    for (let d in data) {
      if (data[d] >= max) {
        max = data[d];
      }
    }
    if (max > 0) {
      this.barData.target = Math.round((Number(data.target) / max) * 100);
      this.barData.pipeline = Math.round((Number(data.pipeline) / max) * 100);
      this.barData.booked = Math.round((Number(data.booked) / max) * 100);
      this.barData.projection = Math.round((Number(data.projection) / max) * 100);
    }
  }


  getData() {
    this.service.getDashboardMetrics(this.params).subscribe((result) => {
      if (Array.isArray(result)) {
        this.resultEmpty = true;
      } else {
        this.resultEmpty = false;
        this.resultData = result;
        let max_currency = Math.max.apply(null, [this.resultData['pipeline__sum'], this.resultData['bookedRevenue__sum'], this.resultData['target__sum']]);
        max_currency = NumberFormat.nFormatter(max_currency, 0, this.currencyFormat);
        this.resultData['projection__sum'] = this.resultData['bookedRevenue__sum'] + (0.5 * Number(this.resultData['pipeline__sum']));

        // Calculate widths before formatting.
        this.getWidth();

        this.resultData['projection__sum'] = Number(NumberFormat.nFormatter(this.resultData['projection__sum'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
        this.resultData['pipeline__sum'] = Number(NumberFormat.nFormatter(this.resultData['pipeline__sum'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
        this.resultData['bookedRevenue__sum'] = Number(NumberFormat.nFormatter(this.resultData['bookedRevenue__sum'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
        this.resultData['target__sum'] = Number(NumberFormat.nFormatter(this.resultData['target__sum'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
      }
      this.initialLoad = true;
    })
  }

  ngOnInit() {
  }
}