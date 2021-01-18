import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef, ElementRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from '../../shared-module/custom-forms/base-input-field';
import { ApiService } from '../../_services/api.service';
import { PrefrencesService } from '../../_services/preferences.service';
import { FieldControlService } from '../../shared-module/custom-forms/_service/field-control.service';
import { MultiSelectCheckboxDropdownSmallField } from '../multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small';
import { MultiSelectCheckboxDropdownSmallField as MultiSelectCheckboxDropdownSmallFieldSharedModule } from '../../shared-module/custom-forms/multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small';
import {
  ILineChartOptions,
} from 'chartist';
import * as Chartist from 'chartist';
import * as ChartistVerticalHint from '../../../assets/js/chartist-plugin-verticalhint';
import * as ChartistTooltip from '../../../assets/js/chartist-plugin-tooltip';
import { Utility } from '../../_helper/utils';
import { toDate, startOfYear, add, format } from 'date-fns';
import { ChartType, ChartEvent } from 'ng-chartist';
import { topHalfLoadingAnimation } from '../../shared-module/_shared-utility/skelton-loader/dataLoadingAnimations';
import { NumberFormat } from '../../_utility/NumberFormat';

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

  selectedMetric = this.dropdownMetrics[1];
  expand: boolean = false;

  lineGraph = true;
  graphHeight;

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
    }
  }
}
