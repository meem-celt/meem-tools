import { Component, OnInit, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';

@Component({
  selector: 'app-revenue-chart',
  templateUrl: './revenue-chart.component.html',
  styleUrls: ['./revenue-chart.component.scss'],
  animations: [topHalfLoadingAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RevenueChartComponent implements OnInit {

  initialLoad: boolean = false;
  resultArrived: boolean = false;

  @Output() public expandDashboardGraph = new EventEmitter();

  /* Dropdown Metric Options */
  dropdownMetrics = [
    { label: 'Target', value: 'target' },
    { label: 'In-System Booked', value: 'booked_revenue' },
    { label: 'Net Delivered', value: 'delivered_revenue' },
    { label: 'Gross Delivered', value: 'gross_delivered_revenue' }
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
    this.expand = !this.expand;
    this.expandDashboardGraph.emit();
    this.graphHeight = this.expand ? '598px' : '298px';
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
