import { Component, OnInit, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { ChartType, ChartEvent } from 'ng-chartist';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { toDate, sub, add, format, differenceInBusinessDays, differenceInCalendarDays } from 'date-fns';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { MultiSelectCheckboxDropdownSmallField as MultiSelectCheckboxDropdownSmallFieldSharedModule } from '../../shared-module/custom-forms/multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small';
import { ILineChartOptions } from 'chartist';
import * as Chartist from 'chartist';
import * as ChartistTooltip from '../../../assets/js/chartist-plugin-tooltip';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import * as ChartistVerticalHint from '../../../assets/js/chartist-plugin-verticalhint';
import * as ChartistHTMLLabels from 'chartist-plugin-htmllabels';

@Component({
  selector: 'app-programmatic-dashboard',
  templateUrl: './programmatic-dashboard.component.html',
  styleUrls: ['./programmatic-dashboard.component.scss']
})
export class ProgrammaticDashboardComponent implements OnInit {
  lineGraph = true;
  graphHeight;
  expand;
  disabled = false;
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

  constructor() {
  }

  ngOnInit() {
    this.initialLoad = true;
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
}
