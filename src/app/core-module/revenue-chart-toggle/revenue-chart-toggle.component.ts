import { Component, OnInit, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-revenue-chart-toggle',
  templateUrl: './revenue-chart-toggle.component.html',
  styleUrls: ['./revenue-chart-toggle.component.scss']
})
export class RevenueChartToggleComponent {
  @Output() public isCurrentMonth = new EventEmitter<boolean>();
  thisMonth = false;

  constructor() { }

  toggle(event) {
    this.thisMonth = event;
    this.isCurrentMonth.emit(this.thisMonth);
  }

}
