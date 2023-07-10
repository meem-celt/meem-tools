import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'dashboard-notch-hover-chart',
  templateUrl: './notch-hover-chart.component.html',
  styleUrls: ['./notch-hover-chart.component.scss']
})
export class NotchHoverChartComponent implements OnInit {
  @Input() data = [];
  @Input() config: any;
  configs = [];
  chartMetrics = [];
  isTooltip = false;

  ngOnInit(): void {
    this.config.chart_type = 'Line';
    Object.entries(this.config.metrics).forEach(([key, value]) => {
      let total = 0;
      this.data.forEach(row => {
        total += row[key];
      });
      this.chartMetrics.push({
        name: key,
        prefix: value['prefix'],
        order: value['order'],
        color: value['color'],
        shortForm: key.substring(0, 3),
        total
      });
    });
    this.chartMetrics.sort((a, b) => a.order - b.order);
    this.configs = [...this.chartMetrics.map(metric => {
      let individualConfig = JSON.parse(JSON.stringify(this.config));
      individualConfig.metrics = {};
      individualConfig.metrics[metric.name] = this.config.metrics[metric.name];
      return individualConfig;
    })];
  }
}
