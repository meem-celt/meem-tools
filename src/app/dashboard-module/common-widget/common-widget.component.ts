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
  colors = [];
  chartMetrics = [];
  legend: string;
  legendReverse = false;

  constructor() { }

  ngOnInit(): void {
    this.height = (this.cardData.height * 108) - 20;
    if (this.cardData.colors) {
      this.colors = [...this.cardData.colors];
    }
    if (this.cardData.chart_type_name.toString() == 'custom') {
      this.initialLoad = true;
      this.resultArrived = true;
    }
    if (['bar', 'line', 'combine'].includes(this.cardData.chart_type_name)) {
      if (this.cardData.card_type_name == 'A2H') {
        this.legend = 'top';
      } else {
        this.legend = 'bottom';
      }
      if (this.cardData.chart_type_name == 'bar' && (this.cardData.chart_meta['stacked'] || this.cardData.chart_meta['trailing'])) {
        this.legendReverse = true;
      }
    }
  }
}
