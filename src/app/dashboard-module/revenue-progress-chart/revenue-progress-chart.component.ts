import { Component, OnInit } from '@angular/core';

import { ApiService } from '../../_services/api.service';
import { PrefrencesService } from '../../_services/preferences.service';

import { Notch } from '../../top-header/notch/notch';
import { NumberFormat } from '../../_utility/NumberFormat';

@Component({
  selector: 'app-revenue-progress-chart',
  templateUrl: './revenue-progress-chart.component.html',
  styleUrls: ['./revenue-progress-chart.component.scss']
})
export class RevenueProgressChartComponent implements OnInit {

  resultData: Notch;
  currencyFormat: string;
  barData = {
    'target': 0,
    'booked': 0,
    'delivered': 0
  }

  dropdownOptions = [
    { value: 'all', label: 'All' }
  ]

  constructor(private service: ApiService, private preference: PrefrencesService) {
    this.getData();
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }

  getWidth() {
    const data = {
      'target': this.resultData.target,
      'booked': this.resultData.booked_revenue,
      'delivered': this.resultData.delivered_revenue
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
    this.service.getNotchData().subscribe((result) => {
      this.resultData = result;
      this.getWidth();
      let max_currency = Math.max.apply(null, [this.resultData.delivered_revenue, this.resultData.booked_revenue, this.resultData.target]);
      max_currency = NumberFormat.nFormatter(max_currency, 0, this.currencyFormat);
      this.resultData.delivered_revenue = Number(NumberFormat.nFormatter(this.resultData.delivered_revenue, 2, this.currencyFormat, max_currency.si)) + max_currency.symbol;
      this.resultData.booked_revenue = Number(NumberFormat.nFormatter(this.resultData.booked_revenue, 2, this.currencyFormat, max_currency.si)) + max_currency.symbol;
      this.resultData.target = Number(NumberFormat.nFormatter(this.resultData.target, 2, this.currencyFormat, max_currency.si)) + max_currency.symbol;
    })
  }

  ngOnInit() {
  }

}
