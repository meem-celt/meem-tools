import { Component, Input } from '@angular/core';

@Component({
  selector: 'dashboard-chart-cell',
  templateUrl: './chart-cell.component.html',
  styleUrls: ['./chart-cell.component.scss']
})
export class ChartCellComponent {
  @Input() row: Array<any>;
  @Input() config: any;

  progressBarPercentage() {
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

  iconName() {
    if (this.config?.value && JSON.parse(this.config.value)?.values) {
      let values = JSON.parse(this.config.value)?.values;
      return this.row[values[0]] ? this.row[values[0]] : this.row[values[1]];
    } else {
      return this.row[this.config.dataKey];
    }
  }
}
