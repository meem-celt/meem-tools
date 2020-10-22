import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../_services/api.service';
import { PrefrencesService } from '../../_services/preferences.service';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { NumberFormat } from '../../_utility/NumberFormat';

@Component({
  selector: 'app-number-widget',
  templateUrl: './number-widget.component.html',
  styleUrls: ['./number-widget.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class NumberWidgetComponent implements OnInit {


  /* Dropdown Metric Options */
  dropdownMetrics = [
    { label: 'Target', value: 'target' },
    { label: 'Booked', value: 'bookedRevenue' },
    { label: 'Delivered', value: 'deliveredRevenue' }
  ]

  selectedMetric = this.dropdownMetrics[1];
  initialLoad: boolean = false;
  resultArrived: boolean = false;
  resultEmpty: boolean = false;
  currencyFormat: string;

  params = {
    'report_parameters': {
      'time_dimension': 'monthly',
      'date_range': {
        'start_date': '2020-07-01',
        'end_date': '2020-07-28'
      },
      'dimensions': [],
      'metrics': [this.selectedMetric.value, 'pipeline'],
    }
  }
  selectedMetricRevenue = '';
  pipelineRevenue = '';

  constructor(private apiService: ApiService, private preference: PrefrencesService) {
    this.changeDateRange(false);
    this.getData();
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }

  ngOnInit() {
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

  changeMetric(value) {
    this.selectedMetric = value;
    this.params.report_parameters.metrics = [this.selectedMetric.value, 'pipeline'];
    this.getData();
  }

  getData() {
    this.selectedMetricRevenue = '';
    this.pipelineRevenue = '';
    this.apiService.getDashboardMetrics(this.params).subscribe(result => {
      if (result.length === 0) {
        this.resultEmpty = true;
      } else {
        this.resultEmpty = false;
        this.selectedMetricRevenue = result[0][this.selectedMetric.value + '__sum'];
        this.pipelineRevenue = result[0].pipeline__sum;
        let max_currency = Math.max.apply(null, [this.selectedMetricRevenue, this.pipelineRevenue]);
        max_currency = NumberFormat.nFormatter(max_currency, 0, this.currencyFormat);
        this.pipelineRevenue = Number(NumberFormat.nFormatter(this.pipelineRevenue, 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
        this.selectedMetricRevenue = Number(NumberFormat.nFormatter(this.selectedMetricRevenue, 2, this.currencyFormat, max_currency.si)) + ' ' + max_currency.symbol;
      }
      this.initialLoad = true;
      this.resultArrived = true;
    })
  }

}
