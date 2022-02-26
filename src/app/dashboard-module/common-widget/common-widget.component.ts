import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';

@Component({
  selector: 'app-common-widget',
  templateUrl: './common-widget.component.html',
  styleUrls: ['./common-widget.component.scss']
})
export class CommonWidgetComponent implements OnInit {
  @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
  @Input() cardData: any;
  initialLoad = false;
  resultArrived = false;
  resultEmpty = false;
  height = 196;
  chartType: string;
  colors = [];
  chartMetrics = [];
  legend: string;
  legendReverse = false;

  constructor() { }

  ngOnInit(): void {
    this.height = (this.cardData.height * 108) - 20;
    this.chartType = this.cardData.chart_type_name;
    if (this.cardData.colors) {
      this.colors = [...this.cardData.colors];
    }
    if (this.chartType == 'Custom') {
      this.initialLoad = true;
      this.resultArrived = true;
    }
    if (['Bar', 'Line', 'Combine'].includes(this.chartType)) {
      this.legend = this.cardData.card_type_name == 'A2H' ? 'top' : 'bottom';
      this.legendReverse = (this.chartType == 'Bar' && this.cardData.chart_meta && (this.cardData.chart_meta['stacked'] || this.cardData.chart_meta['trailing']));
    }
  }
}
