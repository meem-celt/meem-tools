import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef, ElementRef } from '@angular/core';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';

@Component({
  selector: 'app-revenue-chart',
  templateUrl: './revenue-chart.component.html',
  styleUrls: ['./revenue-chart.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class RevenueChartComponent implements OnInit {

  initialLoad: boolean = false;
  resultArrived: boolean = false;

  @Output() public expandDashboardGraph = new EventEmitter<{}>();

  /* Dropdown Metric Options */
  dropdownMetrics = [
    { label: 'Target', value: 'target' },
    { label: 'Booked', value: 'booked_revenue' },
    { label: 'Delivered', value: 'delivered_revenue' }
  ]

  selectedMetric = this.dropdownMetrics[2];
  selectedDimensionMetric: any;
  expand: boolean = false;

  lineGraph = true;
  graphHeight;
  overallParams;

  constructor() {
    this.initialLoad = true;
  }

  toggleExpand() {
    if (this.expand) {
      this.expand = false;
      this.graphHeight = '298px';
    } else {
      this.expand = true;
      this.graphHeight = '598px';
    }
    this.expandDashboardGraph.emit({ component: 'revenue-chart', expand: this.expand });
  }


  changeMetric(value) {
    this.selectedMetric = value;
  }

  ngOnInit() { }

  isResultArrived(event) {
    if(event) {
      this.resultArrived = true;
      this.overallParams = event;
    }
  }
}
