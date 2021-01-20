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
  @Output() public expandDashboardGraph = new EventEmitter<{}>();
  type: ChartType = 'Line';
  initialLoad: boolean = false;
  resultArrived: boolean = false;
  resultEmpty: boolean = false;
  max_currency: any;
  currencyFormat: string;

  /* Filter Form */
  dateRangeOpen = false;
  drilldownOpen = false;
  filterForm: FormGroup;
  filterField: BaseInputField<any>[];
  selectedProgrammaticPartner = 'All';
  expand: boolean = false;
  isExpanded = false;
  resultTotal: number = 0;
  tooltipMetric = '';
  XAxisLabelMonth;

  /* Dropdown Metric Options */
  dateRangeDropdown = [
    { label: '7 Days', value: '7' },
    { label: '15 Days', value: '15' },
    { label: '30 Days', value: '30' },
    { label: 'MTD', value: 'MTD' }
  ]

  metrcicDropdown = [
    { label: 'Revenue (USD)', value: 'revenue_in_dollars' },
    { label: 'Revenue (INR)', value: 'revenue' },
    { label: 'eCPM (USD)', value: 'ecpm_in_dollars' },
    { label: 'eCPM (INR)', value: 'ecpm' },
    { label: 'Ad Requests', value: 'ad_requests' },
    { label: 'Impressions', value: 'impressions' },
    { label: 'Fill Rate (%)', value: 'fill_rate' }
  ]
  selectedDateRange = this.dateRangeDropdown[0];
  selectedMetric = this.metrcicDropdown[0];
  inlast_input_value = 0;

  revenueGraphData = { series: [], labels: [] };

  revenueGraphOptions: ILineChartOptions = {
    height: '265px',
    width: '100%',
    lineSmooth: false,
    axisX: {
      showGrid: true,
      labelOffset: { x: -8 },
    },
    plugins: [ChartistTooltip({
      class: 'db-tooltip',
      anchorToPoint: true,
      appendToBody: true,
      tooltipFnc: (meta, y, index) => {
        let tooltips = document.querySelectorAll<HTMLElement>('g > .svg-tooltip' + meta);
        if (y) {
          tooltips[index].style.visibility = 'visible';
          document.querySelector<HTMLElement>('.db-tooltip').style.visibility = 'visible';
          document.querySelector<HTMLElement>('.db-tooltip').style.width = '104px';
          document.querySelector<HTMLElement>('.db-tooltip').style.height = '67px';
          document.querySelector<HTMLElement>('.db-tooltip').style.padding = '16px';
          return y + ' ' + this.max_currency.symbol + `<br><span class="db-tooltip-text-class text-nowrap text-uppercase">${this.tooltipMetric}</span>`;
        } else {
          // Toggle visibility of all tooltips.
          for (let i = 0; i < 3; i++) {
            let tooltips = document.querySelectorAll<HTMLElement>('g > .svg-tooltip' + i);
            tooltips.forEach(tooltip => tooltip.style.visibility = 'hidden');
          }
          document.querySelector<HTMLElement>('.db-tooltip').style.visibility = 'hidden';
          document.querySelector<HTMLElement>('.db-tooltip').style.width = '0';
          document.querySelector<HTMLElement>('.db-tooltip').style.height = '0';
          document.querySelector<HTMLElement>('.db-tooltip').style.padding = '0';
        }
      }
    }),
    ChartistHTMLLabels()]
  };

  revenueGraphEvents: ChartEvent = {
    draw: (data) => {
      let line = Array.from(document.querySelectorAll('.programmatic-chart .ct-grids') as NodeListOf<any>);
      if (line) {
        for (var i = 0; i < line.length; i++) {
          line[i].classList.add('programmatic')
        }
      }

      /* Set lower line to solid dash */
      let upper_line = Array.from(document.querySelectorAll('.programmatic-chart .ct-label.ct-horizontal.ct-end') as NodeListOf<any>);
      if (upper_line) {
        for (var i = 0; i < upper_line.length; i++) {
          upper_line[i].classList.add('programmatic')
        }
      }

      let lower_line = Array.from(document.querySelectorAll('.programmatic-chart .ct-grid.ct-vertical') as NodeListOf<any>)[0];
      if (lower_line) {
        lower_line.style.strokeDasharray = '0';
        lower_line.style.opacity = '1'
      }
      if (data.type === 'point') {
        var group = new Chartist.Svg('g', {
          style: 'visibility:hidden'
        }, 'svg-tooltip' + data.seriesIndex);

        var circle = new Chartist.Svg('circle', {
          cx: [data.x],
          cy: [data.y],
          r: [5],
          'ct:index': data.index,
          'ct:value': data.value.y,
          'ct:meta': data.seriesIndex,
          style: 'pointer-events: all !important',
          class: 'ct-custom-point',
        }, 'ct-area');


        var rect = new Chartist.Svg('line', {
          x1: data.x,
          x2: data.x,
          y1: data.y + 7,
          y2: data.axisY.chartRect.y1,
          'ct:index': data.index,
          style: 'pointer-events:all !important;stroke: #228cff;stroke-width:1'
        }, 'ct-area')

        group.append(circle);
        group.append(rect);
        data.element.replace(group);
      }
    }
  }

  defaultParams = {
    'date__range': '',
    'partner__name': ''
  }
  tooltipOffset: Number = -112;
  maxCheckAble =  5;
  options = { 'id': 0, 'name': 'All' };
  dateRange;

  constructor(private apiService: ApiService, private fieldCS: FieldControlService, private cdr: ChangeDetectorRef, private preference: PrefrencesService) {
    this.filterField = [
      new MultiSelectCheckboxDropdownSmallFieldSharedModule({
        key: 'programmaticPartner',
        label: 'programmaticPartner',
        url: `core/programmatic_partner/?fields=id,name&`,
        placeHolder: `Search`,
        maxCheckAble: this.maxCheckAble,
        options:''
      })
    ];
    this.filterForm = this.fieldCS.toFormGroup(this.filterField);
   // this.filterForm.controls['programmaticPartner'].setValue([{ 'id': 0, 'name': this.selectedProgrammaticPartner, 'value': this.selectedProgrammaticPartner }]);
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
    this.changeLabels();
  }

  ngOnInit(): void {

  }

  changeLabels() {
    this.resultArrived = false;

    // Clear out all series data. 
    this.revenueGraphData.series = [];
    this.revenueGraphData.labels = [];
    if (this.filterForm && this.filterForm.controls['programmaticPartner'] && this.filterForm.controls['programmaticPartner'].value) {
      if (this.filterForm.controls['programmaticPartner'].value.length > 1) {
        this.selectedProgrammaticPartner = this.filterForm.controls['programmaticPartner'].value.length + ' programmatic partners';
      } else {
        this.selectedProgrammaticPartner = this.filterForm.controls['programmaticPartner'].value[0].name;
      }
      this.tooltipMetric = this.selectedMetric.label;
      this.resultTotal = 0;
      this.XAxisLabelMonth = '';
      this.setDateRange();
      let programmaticPartners = this.filterForm.controls['programmaticPartner'].value;
      // Make defaultParams for each of the years and call the API.
      if (programmaticPartners[0].name === 'All') {
        this.apiService.getProgrammaticPartner().subscribe(res => {
          if (res && res.results) {
            res.results.forEach((partner,index) => {
              let params = Object.assign({}, this.defaultParams);
              params['date__range'] = this.setDaysValue(this.selectedDateRange.value);
              params['partner__name'] = partner.name;
              this.getData(params, partner,res.results.length ,index);
            });
          }
        });
      } else {
        for (let i = 0; i < programmaticPartners.length; i++) {
          let params = Object.assign({}, this.defaultParams);
          params['date__range'] = this.setDaysValue(this.selectedDateRange.value);
          params['partner__name'] = programmaticPartners[i].name;
          this.getData(params, programmaticPartners[i],programmaticPartners.length ,i);
        }
      }
    } else {
      this.apiService.getProgrammaticPartner().subscribe(res => {
        if (res && res.results) {
          let progPartner = [];
          this.setDateRange();
          res.results.forEach((partner,index) => {
            let params = Object.assign({}, this.defaultParams);
            params['date__range'] = this.setDaysValue(this.selectedDateRange.value);
            params['partner__name'] = partner.name;
            progPartner.push(partner)
            if(index <= 4) {
              let progLength = res.results.length < 5 ? res.results.length : 5;
              this.getData(params, partner, progLength ,index);
            }
            if(index + 1 === res.results.length) {
              this.filterForm.controls['programmaticPartner'].setValue(progPartner);
              this.selectedProgrammaticPartner = this.filterForm.controls['programmaticPartner'].value.length + ' programmatic partners';
            }
          });
        }
      });
    }
  }

  changeDateRange(event) {
    if (event) {
      this.selectedDateRange = event;
      this.changeLabels();
    }
  }

  changeMetric(event) {
    if (event) {
      this.selectedMetric = event;
      this.changeLabels();
    }
  }

  changeProgrammaticPartner() {
    this.cdr.detectChanges();
    this.changeLabels();
  }

  resetFilters() {
    this.selectedDateRange = this.dateRangeDropdown[0];
    this.selectedMetric = this.metrcicDropdown[0];
    let newFilter = 'salesPerson';
    // this.defaultParams.report_parameters.dimension_filters = [];
    // this.defaultParams.report_parameters.metrics = [this.selectedMetric.value];
    this.filterField = [
      new MultiSelectCheckboxDropdownSmallFieldSharedModule({
        key: 'programmaticPartner',
        label: 'programmaticPartner',
        url: `core/programmatic_partner/?fields=id,name&`,
        placeHolder: `Search`,
        maxCheckAble: this.expand ? 1000 : 5,
        options: this.expand ? { 'id': 0, 'name': 'All' } : ''
      })
    ];
    this.filterForm = this.fieldCS.toFormGroup(this.filterField);
    if(this.expand) {
      this.selectedProgrammaticPartner = 'All';
      this.filterForm.controls['programmaticPartner'].setValue([{ 'id': 0, 'name': this.selectedProgrammaticPartner, 'value': this.selectedProgrammaticPartner }]);
    }
    this.changeLabels();
    //  this.selectedDrilldown = 'All';
    // this.changeDimension(this.selectedDimension);
  }

  setDaysValue(option) {
    let date_range_value = [new Date(), new Date()];
    switch (true) {
      case ((option === '7') || (option === '15') || (option === '30')):
        date_range_value[1] = toDate(date_range_value[1]);
        date_range_value[0] = toDate(sub(date_range_value[0], { days: Number(option - 1) }));
        date_range_value = date_range_value.slice();
        break;
      case (option === 'MTD'):
        date_range_value[1] = toDate(date_range_value[1]);
        date_range_value[0] = new Date(date_range_value[0].getFullYear(), date_range_value[0].getMonth(), 1);
        date_range_value = date_range_value.slice();
        break;
      default:
        break;
    }
    return this.getFormValue(date_range_value);
  }

  getFormValue(date_range) {
    return new Date(date_range[0].getTime() - date_range[0].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0] + "," + new Date(date_range[1].getTime() - date_range[1].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
  }

  toggleExpand() {
    if (this.expand) {
      this.expand = false;
      this.revenueGraphOptions.height = '265px';
      this.tooltipOffset = -112;
      let selectedValues = this.filterForm.controls['programmaticPartner'].value;
      this.filterField = [
        new MultiSelectCheckboxDropdownSmallFieldSharedModule({
          key: 'programmaticPartner',
          label: 'programmaticPartner',
          url: `core/programmatic_partner/?fields=id,name&`,
          placeHolder: `Search`,
          maxCheckAble: 5,
          options: ''
        })
      ];
      this.filterForm = this.fieldCS.toFormGroup(this.filterField);
      if(selectedValues[0].name !== 'All') {
        this.filterForm.controls['programmaticPartner'].setValue(selectedValues);
      } 
    } else {
      this.expand = true;
      this.revenueGraphOptions.height = '598px';
      this.tooltipOffset = -112;
      let selectedValues = this.filterForm.controls['programmaticPartner'].value;
      this.filterField = [
        new MultiSelectCheckboxDropdownSmallFieldSharedModule({
          key: 'programmaticPartner',
          label: 'programmaticPartner',
          url: `core/programmatic_partner/?fields=id,name&`,
          placeHolder: `Search`,
          maxCheckAble: 1000,
          options: { 'id': 0, 'name': 'All' }
        })
      ];
      this.filterForm = this.fieldCS.toFormGroup(this.filterField);
      this.filterForm.controls['programmaticPartner'].setValue(selectedValues);
    }
    this.resultArrived = false;
    this.changeLabels();
    this.expandDashboardGraph.emit({ component: 'programmatic-chart', expand: this.expand });
  }

  getData(passedParams, programmaticPartners,totalLength,index) {
    let dateRangeCount;
    if (this.selectedDateRange.value === 'MTD') {
      dateRangeCount = (differenceInCalendarDays(new Date(), new Date(new Date().getFullYear(), new Date().getMonth(), 1))) + 1;
    } else {
      dateRangeCount = Number(this.selectedDateRange.value);
    }
    this.apiService.getProgrammaticMetrics(this.apiService.toQueryParams(passedParams), this.selectedMetric.value, dateRangeCount).toPromise().then(result => {
      let graphData = [];
      if (result && result.results) {
        result.results.reverse().forEach(res => {
          // if(res[this.selectedMetric.value]) {
          graphData.push(Number(res[this.selectedMetric.value]));
          //}
        });

        let newGraphLabels = [];

        /* If this is the first graph, add labels */
        if (this.revenueGraphData.series.length === 0) {
          // Get the current year and add all days.

          for (let i = 0; i <= dateRangeCount - 1; i++) {
            let date = new Date();
            let label = sub(new Date(date), { days: i });
            newGraphLabels.push(format(label, 'ddMMMyy'));
          }
          this.revenueGraphData.labels = newGraphLabels.reverse();
        }
        let revenueGraphList = [];
        for (let i = 0; i <= this.revenueGraphData.labels.length - 1; i++) {
          if (graphData[i]) {
            revenueGraphList.push(graphData[i]);
          } else {
            revenueGraphList.push(0);
          }
        }

        this.revenueGraphData.series.push({ "name": programmaticPartners.name, "actualData": revenueGraphList, "data": revenueGraphList });

        // Temp array of all values to get max currency
        let temp = [];
        this.revenueGraphData.series.forEach(series => {
          series.actualData.forEach(el => {
            temp.push(el);
          })
        });
        /* Chart Ticks */
        this.max_currency = Math.max.apply(null, temp);
        this.max_currency = NumberFormat.nFormatter(this.max_currency, 0, this.currencyFormat);

        // Recalculate max currency
        this.revenueGraphData.series.forEach(series => {
          series.data = series.actualData.map(el => { return Number(NumberFormat.nFormatter(el, 2, this.currencyFormat, this.max_currency.si)) });
        })

        // Vertical Hint
        this.revenueGraphOptions.plugins.push(
          ChartistVerticalHint({
            valueSuffix: ' ' + this.max_currency.symbol,
            seriesLabel: [],
            customSelector: 'programmatic',
            class: 'programmatic',
            verticalhintOffset: { x: 0, y: this.tooltipOffset }
          })
        )

        this.revenueGraphOptions.axisY = {
          labelInterpolationFnc: (value, index, label) => {
            let str_value = value.toString();
            if (str_value.length > 4) {
              str_value = str_value.substring(0, str_value.length - 1);
            }
            return `<span class ="ct-label ct-vertical ct-start">${str_value} ${this.max_currency.symbol}</span>`;
          }
        }
        this.revenueGraphOptions.axisX = {
          labelInterpolationFnc: (value, index, label) => {
            let xLabels;
            // if (label.length > 7 && label.length <= 15) {
            //   xLabels = index % 2 === 0 || index === label.length - 1 ? value : null;
            //   return this.getXAxisLabel(xLabels);
            // }
            // else if (label.length > 15) {
            //   xLabels = index % 5 === 0 || index === label.length - 1 ? value : null;
            //   return this.getXAxisLabel(xLabels);
            // }
            // else {
              return this.getXAxisLabel(value);
          //  }
          }
        }

        // Check for empty 
        if (result.results.length === 0) {
          this.resultTotal = this.resultTotal + 1;
        }
        if (this.resultTotal === this.revenueGraphData.series.length) {
          this.resultEmpty = true;
        } else {
          this.resultEmpty = false;
        }
        if(totalLength === index+1) {
          this.revenueGraphData.series.sort((a, b) => b.name - a.name);
          this.resultArrived = true;
          this.initialLoad = true;
          this.cdr.detectChanges();
        }
      }
    });
  }

  getXAxisLabel(value) {
    if (value) {
      if (this.XAxisLabelMonth !== new Date(value).getMonth()) {
        this.XAxisLabelMonth = new Date(value).getMonth();
        return `<span class ="ct-label ct-horizontal ct-end" id="${value}">${new Date(value).getDate()}</span>
      <span class ="ct-label ct-horizontal ct-end mt-1 text-nowrap" id="${value}">${format(new Date(value), "MMM '''").concat(format(new Date(value), 'yy'))}</span>`;
      } else {
        return `<span class ="ct-label ct-horizontal ct-end text-nowrap" id="${value}">${new Date(value).getDate()}</span>`;
      }
    }
  }

  setDateRange() {
    const startDateRange = this.setDaysValue(this.selectedDateRange.value).split(',')[0];
    const endDateRange = this.setDaysValue(this.selectedDateRange.value).split(',')[1];
    this.dateRange = `(${format(new Date(startDateRange), "d MMM'''").concat(format(new Date(startDateRange), 'yy'))}-${format(new Date(endDateRange), "d MMM'''").concat(format(new Date(endDateRange), 'yy'))})`;
  }
}
