import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { PrefrencesService } from 'src/app/_services/preferences.service';

@Component({
  selector: 'dashboard-progress-chart',
  templateUrl: './progress-chart.component.html',
  styleUrls: ['./progress-chart.component.scss']
})
export class ProgressChartComponent implements OnChanges {
  @Input() config: any;
  @Input() data: any;
  currencyFormat: string;
  decimalsFormat: number;
  values: any[];
  maxValue: number;

  constructor(private preference: PrefrencesService) {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
      this.decimalsFormat = result.filter(el => el['name'] == 'decimals_locale')[0]['value'];
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data?.currentValue) {
      this.getData();
    }
  }

  getData() {
    this.values = [];
    Object.entries(this.config.metrics).forEach(([key, metric]) => {
      this.values.push({ key: metric['key'], name: metric['name'], value: (this.data[0][key] ?? 0), color: metric['color'] });
    });
    this.maxValue = Math.max(...this.values.map(value => value.value));
    this.values.forEach((value: any) => {
      value['width'] = value.value ? ((value.value / this.maxValue) * 100) : 0;
    });
  }
}
