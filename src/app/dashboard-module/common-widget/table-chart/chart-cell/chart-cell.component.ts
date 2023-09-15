import { Component, Input, OnInit } from '@angular/core';
import { PrefrencesService } from 'src/app/_services/preferences.service';

@Component({
  selector: 'dashboard-chart-cell',
  templateUrl: './chart-cell.component.html',
  styleUrls: ['./chart-cell.component.scss']
})
export class ChartCellComponent implements OnInit {
  @Input() subFilter: any;
  @Input() row: Array<any>;
  @Input() config: any;
  @Input() recheck: number;
  currencyFormat: string;
  decimalsFormat: number;
  dateFormat = "dd MMM '''yy";
  progressBarPercentage: number;

  constructor(private preference: PrefrencesService) {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
      this.decimalsFormat = result.filter(el => el['name'] == 'decimals_locale')[0]['value'];
    });
  }

  ngOnInit(): void {
    if (this.config?.meta?.dateFormat) {
      this.dateFormat = this.config.meta.dateFormat;
    }
    if (this.config?.meta?.currencyFormat) {
      this.currencyFormat = this.config.meta.currencyFormat;
    }
    if (this.config.columnType == 'progressBar') {
      this.progressBarPercentage = this.getProgressBarPercentage();
    }
  }

  getProgressBarPercentage() {
    let backgroundValue = this.row[JSON.parse(this.config.value)['backgroundKey']];
    let barValue = this.row[JSON.parse(this.config.value)['barKey']];

    if (!backgroundValue || !barValue) {
      return 0;
    } else if (barValue >= backgroundValue) {
      return 100;
    } else {
      return parseFloat(((barValue / backgroundValue) * 100).toFixed(2));
    }
  }

  jsonParse(data: any) {
    return JSON.parse(data);
  }

  icon(type: string): string {
    return this.nearestElementValue(this.config?.meta?.[type]);
  }

  nearestElementValue(keys: string[]): string {
    if (keys?.length) {
      for (let i = 0; i < keys.length; i++) {
        if (this.row[keys[i]]) {
          return this.row[keys[i]];
        }
      }
    }

    return '';
  }
}
