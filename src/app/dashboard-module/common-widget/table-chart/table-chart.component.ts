import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-table-chart',
  templateUrl: './table-chart.component.html'
})
export class TableChartComponent {
  @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
  @Output() loadedEvent = new EventEmitter<any>();
  @Input() cardData: any;

  constructor() { }

}
