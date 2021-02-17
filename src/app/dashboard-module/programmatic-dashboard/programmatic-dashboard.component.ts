import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef, AfterViewChecked } from '@angular/core';
import { ChartType } from 'ng-chartist';

@Component({
  selector: 'app-programmatic-dashboard',
  templateUrl: './programmatic-dashboard.component.html',
  styleUrls: ['./programmatic-dashboard.component.scss']
})
export class ProgrammaticDashboardComponent implements OnInit,AfterViewChecked {
  lineGraph = true;
  graphHeight;
  expand;
  disabled = false;
  isFormValid = true;
  @Output() public expandDashboardGraph = new EventEmitter<{}>();
  type: ChartType = 'Line';
  initialLoad: boolean = false;
  resultArrived: boolean = false;
  isExpanded = false;
  isReset;

  /* Dropdown Metric Options */
  dateRangeDropdown = [
    { label: '7 Days', value: '7' },
    { label: '15 Days', value: '15' },
    { label: '30 Days', value: '30' },
    { label: 'MTD', value: 'MTD' }
  ]
  selectedDateRange = this.dateRangeDropdown[0];
  overallParams;
  params;

  dateRange;

  constructor(private cdr : ChangeDetectorRef) {
  }

  ngOnInit() {
    this.initialLoad = true;
  }

  ngAfterViewChecked(){
    this.cdr.detectChanges();
  }

  toggleExpand() {
    if (this.expand) {
      this.expand = false;
    } else {
      this.expand = true;
    }
    this.expandDashboardGraph.emit({ component: 'programmatic-chart', expand: this.expand });
  }

  isResultArrived(event) {
    if(event) {
      this.resultArrived = true;
      this.disabled = false;
      this.isReset = false;
    }
  }

  changeDateRange(event) {
    if (event && event.value !== this.selectedDateRange.value) {
      this.selectedDateRange = event;
      this.disabled = true;
    }
  }

  setSelectedParams($event) {
    if($event) {
      this.overallParams = $event;
    }
  }

  getDateRange($event) {
    if($event) {
      this.isReset = true;
      this.selectedDateRange = this.dateRangeDropdown[0];
    }
  }

  isProgFormValid($event) {
    if($event) {
      this.isFormValid = false;
    } else {
      this.isFormValid = true;
    }
  }
}
