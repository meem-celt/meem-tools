import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-table-chart',
  templateUrl: './table-chart.component.html'
})
export class TableChartComponent {
  @Input() cardData: any;

  constructor() { }

}
