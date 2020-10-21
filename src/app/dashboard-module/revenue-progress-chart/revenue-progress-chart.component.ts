import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../_services/api.service';
import { PrefrencesService } from '../../_services/preferences.service';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { NumberFormat } from '../../_utility/NumberFormat';

@Component({
  selector: 'app-revenue-progress-chart',
  templateUrl: './revenue-progress-chart.component.html',
  styleUrls: ['./revenue-progress-chart.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class RevenueProgressChartComponent implements OnInit {

  resultData = {
    'deliveredRevenue__sum': '',
    'bookedRevenue__sum': '',
    'target__sum': ''
  };
  resultEmpty: boolean = false;
  initialLoad: boolean = false;
  currencyFormat: string;
  screenWidth: number;
  barData = {
    'target': 0,
    'booked': 0,
    'delivered': 0
  }
  params = {
    'report_parameters': {
      'time_dimension': 'monthly',
      'date_range': {
        'start_date': '2020-07-01',
        'end_date': '2020-07-28'
      },
      'metrics': ['target','bookedRevenue','deliveredRevenue', 'pipeline'],
    }
  }

  constructor(private service: ApiService, private preference: PrefrencesService) {
    this.changeDateRange(false);
    this.getData();
    this.screenWidth = window.screen.width;
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }

  changeDateRange(isYearly) {
    let tzoffset = (new Date()).getTimezoneOffset() * 60000;
    
    if (isYearly) {
      this.params.report_parameters.time_dimension = 'year';
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = new Date(new Date(new Date().getFullYear(), 0, 1).getTime() - tzoffset).toISOString().split('T')[0];
    } else {
      this.params.report_parameters.time_dimension = 'monthly';
      this.params.report_parameters.date_range.end_date = new Date().toISOString().split('T')[0];
      this.params.report_parameters.date_range.start_date = new Date(new Date(new Date().getFullYear(), 3, 1).getTime() - tzoffset).toISOString().split('T')[0];
    }
    this.getData();
  }

  getWidth() {
    const data = {
      'target': this.resultData['target__sum'],
      'booked': this.resultData['bookedRevenue__sum'],
      'delivered': this.resultData['deliveredRevenue__sum']
    }
    let max = 0;
    for (let d in data) {
      if (data[d] > max) {
        max = data[d];
      }
    }
    if (max > 0) {
      this.barData.target = Math.round((Number(data.target) / max) * 100);
      this.barData.delivered = Math.round((Number(data.delivered) / max) * 100);
      this.barData.booked = Math.round((Number(data.booked) / max) * 100);
    }
  }

  getData() {
    this.service.getDashboardMetrics(this.params).subscribe((result) => {
      this.initialLoad = true;
      if (result.length === 0) {
        this.resultEmpty = true;
      } else {
        this.resultEmpty = false;
        this.resultData = result[0];
        this.getWidth();
        let max_currency = Math.max.apply(null, [this.resultData['deliveredRevenue__sum'], this.resultData['bookedRevenue__sum'], this.resultData['target__sum']]);
        max_currency = NumberFormat.nFormatter(max_currency, 0, this.currencyFormat);
        this.resultData['deliveredRevenue__sum'] = Number(NumberFormat.nFormatter(this.resultData['deliveredRevenue__sum'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
        this.resultData['bookedRevenue__sum'] = Number(NumberFormat.nFormatter(this.resultData['bookedRevenue__sum'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
        this.resultData['target__sum'] = Number(NumberFormat.nFormatter(this.resultData['target__sum'], 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
      }
    })
  }

  ngOnInit() {
  }

}
