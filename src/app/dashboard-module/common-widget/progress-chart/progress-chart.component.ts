import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { MetricService } from 'src/app/_services/metric.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';

@Component({
  selector: 'dashboard-progress-chart',
  templateUrl: './progress-chart.component.html',
  styleUrls: ['./progress-chart.component.scss']
})
export class ProgressChartComponent implements OnChanges {
  @Input() config: any;
  @Input() data: any[];
  @Input() mini: boolean;
  currency: string;
  currencyFormat: string;
  decimalsFormat: number;
  numberFormat: string;
  values: any[];
  colors: string[] = [];

  constructor(private preference: PrefrencesService, private dataShare: DataShareService, 
    private metricService: MetricService, private utils: UtilsService) {
    this.preference.getPreferences().subscribe(result => {
      this.currency = result.filter(el => el['name'] == 'currency')[0]['value'];
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
      this.decimalsFormat = result.filter(el => el['name'] == 'decimals_locale')[0]['value'];
      this.numberFormat = result.filter(el => el['name'] == 'number_locale')[0]['value'];
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data?.currentValue) {
      this.getData();
    }
  }

  getData() {
    let currencyPrefix = this.config.currencyPrefix ? (this.currency + ' ') : '';
    this.values = [];
    if (this.config?.dimensions && Object.keys(this.config.dimensions).length) {
      Object.entries(this.config.dimensions).forEach(([key, dimension]) => {
        let value = Array.isArray(this.data) ? (this.data.find((row: any) => row[dimension['key']] == key)?.[dimension['metric']] ?? 0) : 0;
        this.pushChartData(dimension['name'] ?? key, value, dimension['color'], dimension['bar'], dimension['order']);
      });
    } else if (this.config?.metrics && Object.keys(this.config.metrics).length) {
      let data = Array.isArray(this.data) ? this.data[0] : this.data;
      Object.entries(this.config.metrics).forEach(([key, metric]) => {
        this.pushChartData(metric['name'] ?? key, data?.[key], metric['color'], metric['bar'], metric['order'], metric['shortForm']);
      });
    } else {
      let dimension = '';
      let metric = [];
      let data = Array.isArray(this.data) ? this.data[0] : this.data;
      for (let i = 0; i < Object.keys(data).length; i++) {
        let key = Object.keys(data)[i];
        let value = data[key];

        if (typeof value == 'number') {
          metric.push(key)
        } else {
          dimension = key;
        }
      }

      if (dimension) {
        this.data.forEach(row => {
          this.pushChartData(dimension['name'], row[metric[0]]);
        });
      } else {
        Object.entries(this.data).forEach(([key, metric]) => {
          this.pushChartData(key, metric);
        });
      }
    }
    this.values.sort((a, b) => a.order - b.order);
    let barIndex = this.values.findIndex(value => value.bar);
    if (barIndex != -1) {
      let bar = this.values.splice(barIndex, 1);
	    this.values.splice(0, 0, bar[0]);
    }
    let maxValue = Math.max(...this.values.map(value => value.value));
    let maxValueFormat = NumberFormat.nFormatter(maxValue, this.decimalsFormat, this.currencyFormat);
    this.values.forEach((value: any) => {
      value['width'] = value.value ? ((value.value / maxValue) * 100) : 0;
      value['formattedValue'] = this.metricService.formatValue(maxValueFormat, value.value, true, this.currencyFormat, this.decimalsFormat, false, true, currencyPrefix);
      value['tooltipValue'] = value.value ? this.utils.getcommaSeparatedNumber(value.value, this.numberFormat, { maximumFractionDigits: this.decimalsFormat }) : '';
      if (this.mini && !value?.shortForm) {
        value.shortForm = value.name.charAt(0);
      }
    });
  }

  pushChartData(name: string, value: any, color?: string, bar = false, order = 0, shortForm?: string) {
    value = value ?? 0;
    color = color ?? this.dataShare.getRandomColor(this.colors);
    this.colors.push(color);
    this.values.push({ name, value, color, bar, order, shortForm });
  }
}
