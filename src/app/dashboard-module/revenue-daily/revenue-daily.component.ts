import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef, ElementRef, ChangeDetectionStrategy } from '@angular/core';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';

@Component({
  selector: 'app-revenue-daily',
  templateUrl: './revenue-daily.component.html',
  styleUrls: ['./revenue-daily.component.scss'],
  animations: [topHalfLoadingAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RevenueDailyComponent implements OnInit {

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
  dateRangeDropdown = [
    { label: 'Year', value: 'Year' },
    { label: 'Month', value: 'Month' }
  ]
  
  selectedDateRange = this.dateRangeDropdown[0];
  selectedMetric = this.dropdownMetrics[2];
  selectedDimensionMetric: any;
  expand: boolean = false;
  selectedTime = 'Year';

  lineGraph = true;
  graphHeight;
  overallParams;

  constructor() {
    this.initialLoad = true;
  }

  toggleExpand() {
    this.expand = !this.expand;
    this.expandDashboardGraph.emit();
    this.graphHeight = this.expand ? '568px' : '268px';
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

  changeDateRange(event) {
      this.selectedDateRange = event
      this.selectedTime = event.value;
      this.selectedMetric = Object.assign({}, this.selectedMetric);
  }
}

