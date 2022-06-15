import { Component, Input } from '@angular/core';

@Component({
  selector: 'dashboard-chart-cell',
  templateUrl: './chart-cell.component.html',
  styleUrls: ['./chart-cell.component.scss']
})
export class ChartCellComponent {
  @Input() row: Array<any>;
  @Input() config: any;
}
