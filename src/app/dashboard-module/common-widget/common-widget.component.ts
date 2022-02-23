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
  legend: string;
  legendReverse = false;

  constructor() { }

  ngOnInit(): void {
    this.height = (this.cardData.height * 108) - 20;
    if (this.cardData.chart_type_name.toString() == 'custom') {
      this.initialLoad = true;
    }
    if (['custom', 'table'].includes(this.cardData.chart_type_name.toString())) {
      this.resultArrived = true;
    }
    if (['bar', 'line', 'combine'].includes(this.cardData.chart_type_name) && this.cardData.chart_meta.metrics.length > 1) {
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
