import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-custom-chart',
  templateUrl: './custom-chart.component.html'
})
export class CustomChartComponent {
  @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
  @Input() cardData: any;

  constructor() { }

}
