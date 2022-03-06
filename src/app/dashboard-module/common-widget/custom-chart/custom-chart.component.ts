import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'dashboard-custom-chart',
  templateUrl: './custom-chart.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CustomChartComponent {
  @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
  @Input() cardData: any;

  constructor() { }

}
