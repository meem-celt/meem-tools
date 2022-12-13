import { Component, ChangeDetectorRef, Output, EventEmitter, Input, SimpleChanges } from '@angular/core';
import { ChartType, ChartEvent } from 'ng-chartist';
import { UntypedFormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input.field';
import { toDate, sub, format, differenceInCalendarDays, subDays, addDays } from 'date-fns/esm';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { MultiSelectCheckboxDropdownSmallField as MultiSelectCheckboxDropdownSmallFieldSharedModule } from '../../../shared-module/custom-forms/multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small.field';
import { FormatCurrencyPipe } from 'src/app/_pipes/FormatCurreny/format-currency.pipe';
import { ILineChartOptions } from 'chartist';
import * as Chartist from 'chartist';
import * as ChartistTooltip from '../../../../assets/js/chartist-plugin-tooltip';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import * as ChartistVerticalHint from '../../../../assets/js/chartist-plugin-verticalhint';
import * as ChartistHTMLLabels from 'chartist-plugin-htmllabels';
import { ProgrammaticUtlity } from './../programmatic.utility';
import { MixpanelService } from 'src/app/_services/mixpanel.service';


@Component({
  selector: 'app-programmatic-line-chart',
  templateUrl: './programmatic-line-chart.component.html',
  styleUrls: ['./programmatic-line-chart.component.scss']
})
export class ProgrammaticLineChartComponent {
  type: ChartType = 'Line';
  max_currency: any;
  initialLoad: boolean = false;
  resultArrived: boolean = false;
  @Input() selectedDateRange;
  @Input() isExpanded = false;
  @Input() overallParams;
  @Input() isReset;
  @Output() public isResultArrived = new EventEmitter<{}>();
  @Output() public selectedParams = new EventEmitter<{}>();
  @Output() public dateRangeReset = new EventEmitter<{}>();
  @Output() public isProgFormValid = new EventEmitter<{}>();

  resultEmpty: boolean = false;
  currencyFormat: string;

  /* Filter Form */
  dateRangeOpen = false;
  drilldownOpen = false;
  filterForm: UntypedFormGroup;
  filterField: BaseInputField<any>[];
  selectedProgrammaticPartner = 'All';
  expand: boolean = false;
  resultTotal: number = 0;
  tooltipMetric = '';
  XAxisLabelMonth;
  yAxisDiff;

  /* Dropdown Metric Options */
  dateRangeDropdown = [
    { label: '7 Days', value: '7' },
    { label: '15 Days', value: '15' },
    { label: '30 Days', value: '30' },
    { label: 'MTD', value: 'MTD' }
  ]

  metrcicDropdown = [
    { label: 'Revenue (USD)', value: 'revenue_in_dollars' , 'apiKey' : 'revenue_in_dollars__sum' },
    { label: 'eCPM (USD)', value: 'ecpm_in_dollars', 'apiKey' : 'ecpm_in_dollars' },
    { label: 'Ad Requests', value: 'inventory', 'apiKey' : 'inventory__sum' },
    { label: 'Impressions', value: 'impressions', 'apiKey' : 'impressions__sum' },
    { label: 'Fill Rate (%)', value: 'fill_rate', 'apiKey' : 'fill_rate' }
  ];

  selectedMetric = this.metrcicDropdown[1];
  inlast_input_value = 0;

  revenueGraphData = { series: [], labels: [] };

  revenueGraphOptions: ILineChartOptions = {
    height: '265px',
    width: '100%',
    low: 0,
    lineSmooth: false,
    axisX: {
      showGrid: true,
      labelOffset: { x: -8 },
    },
    plugins: [ChartistTooltip({
      class: 'prog-db-tooltip',
      anchorToPoint: true,
      appendToBody: true,
      tooltipFnc: (meta, y, index) => {
        let tooltips = document.querySelectorAll<HTMLElement>('g > .svg-tooltip-programmatic' + meta + '-' + index);
        if (y) {
          if(tooltips[index]) {
            tooltips[index].style.visibility = 'visible';
          } else {
            for (let i = 0; i <= tooltips.length - 1; i++) {
              if ((tooltips[i].firstChild as HTMLElement).getAttribute('ct:value') === y) {
                tooltips[i].style.visibility = 'visible';
              }
            }
          }
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.visibility = 'visible';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.width = '104px';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.height = '67px';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.padding = '16px';
          return y + ' ' + this.max_currency.symbol + `<br><span class="prog-db-tooltip-text-class text-nowrap text-uppercase">${this.tooltipMetric}</span>`;
        } else {
          // Toggle visibility of all tooltips.
          for (let i = 0; i < 8; i++) {
            let tooltips = document.querySelectorAll<HTMLElement>('g > .programmatic-line' + i);
            tooltips.forEach(tooltip => tooltip.style.visibility = 'hidden');
          }
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.visibility = 'hidden';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.width = '0';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.height = '0';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.padding = '0';
        }
      }
    }),
    ChartistHTMLLabels()
  ]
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
      let lower_line_next = Array.from(document.querySelectorAll('.programmatic-chart .ct-grid.ct-vertical') as NodeListOf<any>)[1];
      if (lower_line && lower_line_next) {
        this.yAxisDiff = Number(lower_line.getAttribute("y2")) - Number(lower_line_next.getAttribute("y1"));
        if (this.yAxisDiff) {
          let yLabelRef = Array.from(document.querySelectorAll('.programmatic-label'));
          for (let i = 0; i <= yLabelRef.length - 1; i++) {
            if(i === yLabelRef.length - 1) {
              yLabelRef[i].setAttribute('style', 'margin-top: 20px');
            } else {
              yLabelRef[i].setAttribute('style', 'margin-top:' + (this.yAxisDiff.toFixed(2) - 10) + 'px');
            }
          }
        }
      }
      if (lower_line) {
        lower_line.style.strokeDasharray = '0';
        lower_line.style.opacity = '1'
      }
      if (data.type === 'point') {
        var group = new Chartist.Svg('g', {
          style: 'visibility:hidden'
        }, 'svg-tooltip-programmatic' + data.seriesIndex + '-'+ data.index + ' ' + 'programmatic-line' + data.seriesIndex);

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
  selecteProgPartnerArr = [];
  defaultParams = {
    'report_parameters': {
      'time_dimension': 'day',
      'date_range': {
        'start_date': '',
        'end_date': ''
      },
      'dimensions': [
        "partner__name"
      ],
      'dimension_filters': [],
      'metrics': [this.selectedMetric.value],
      'order_by': [
        {
          'field_name': 'day'
        }
      ],
      "meta_in_response": "True"
    }
  }
  tooltipOffset: Number = -127;
  maxCheckAble = 5;
  options = { 'id': 0, 'name': 'All' };
  dateRange;
  disabled = false;
  disableNextRangeButton = false;
  startDateRange;
  endDateRange;
  totalDataFecth = 0;
  revenueGraphLabels = [];

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService, private fieldCS: FieldControlService,
    private cdr: ChangeDetectorRef, private preference: PrefrencesService,
    private mixpanelService: MixpanelService) {
    this.filterField = [
      new MultiSelectCheckboxDropdownSmallFieldSharedModule({
        key: 'programmaticPartner',
        label: 'programmaticPartner',
        url: `adservers/programmatic_template_partner/?fields=id,name&show_in_report=True&`,
        placeHolder: `Search`,
        maxCheckAble: this.maxCheckAble,
        options: ''
      })
    ];
    this.filterForm = this.fieldCS.toFormGroup(this.filterField);
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
    this.initialLoad = true;
    this.resultArrived = true;
    this.addMetric();
  }


  addMetric() {
    this.preference.getPreferences().subscribe(result => {
      const currency_index = result.findIndex(x => x['name'] ==="currency");
        const locale_index = result.findIndex(x => x['name'] ==="currency_locale");
        if(result[currency_index] && result[locale_index]) {
            this.metrcicDropdown.push({ label: `Revenue (${result[currency_index]['value']})`, value: 'revenue', 'apiKey': 'revenue__sum' });
            this.metrcicDropdown.push({ label: `eCPM (${result[currency_index]['value']})`, value: 'ecpm', 'apiKey': 'ecpm' });
        }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.selectedDateRange && changes.selectedDateRange.currentValue !== undefined) {
      if (changes.overallParams && changes.overallParams.currentValue !== undefined) {
        // retain selected filters
        this.filterField[0]['toggle'] = true;
        this.selectedMetric = changes.overallParams.currentValue['selectedMetric'];
        if (changes.overallParams.currentValue['selectedProgrammaticPartner'][0] && changes.overallParams.currentValue['selectedProgrammaticPartner'][0].name !== 'All') {
          this.filterForm.controls['programmaticPartner'].setValue(changes.overallParams.currentValue['selectedProgrammaticPartner']);
        }
        this.dateRange = changes.overallParams.currentValue['selectedDateRange'];
        this.startDateRange = changes.overallParams.currentValue['startDateRange'];
        this.endDateRange = changes.overallParams.currentValue['endDateRange'];
        this.changeLabels();
      } else {
        if (!changes.isReset || (changes.isReset && changes.isReset.currentValue === undefined)) {
          this.setDateRange();
          this.changeLabels();
        }
      }
    }
    if (changes.isExpanded && changes.isExpanded.currentValue !== undefined) {
      this.expand = changes.isExpanded.currentValue;
      if (!changes.overallParams) {
        this.toggleExpand();
      } else {
        this.revenueGraphOptions.height = changes.isExpanded.currentValue ? '589px' : '265px';
      }
    }
    if (changes.isReset && changes.isReset.currentValue !== undefined) {
      if (changes.isReset.currentValue) {
        this.selectedDateRange = this.dateRangeDropdown[0];
        this.selectedMetric = this.metrcicDropdown[0];
        this.filterField = [
          new MultiSelectCheckboxDropdownSmallFieldSharedModule({
            key: 'programmaticPartner',
            label: 'programmaticPartner',
            url: `adservers/programmatic_template_partner/?fields=id,name&show_in_report=True&`,
            placeHolder: `Search`,
            maxCheckAble: this.expand ? 1000 : 5,
            options: this.expand ? { 'id': 0, 'name': 'All' } : ''
          })
        ];
        this.filterForm = this.fieldCS.toFormGroup(this.filterField);
        if (this.expand) {
          this.selectedProgrammaticPartner = 'All';
          this.filterForm.controls['programmaticPartner'].setValue([{ 'id': 0, 'name': this.selectedProgrammaticPartner, 'value': this.selectedProgrammaticPartner }]);
        }
        this.setDateRange();
        this.changeLabels();
      }
    }
  }

  changeLabels() {
    this.resultArrived = false;
    this.disabled = true;
    // Clear out all series data. 
    this.revenueGraphData.series = [];
    this.revenueGraphData.labels = [];
    this.selecteProgPartnerArr = [];
    this.revenueGraphLabels = [];
    this.totalDataFecth = 0;
    this.resultTotal = 0;
    this.tooltipMetric = this.selectedMetric.label;
    if(new Date().getMonth() ===  new Date(this.endDateRange).getMonth() &&  new Date().getDate() ===  new Date(this.endDateRange).getDate()) {
      this.disableNextRangeButton = true;
    }
    if (this.filterForm && this.filterForm.controls['programmaticPartner'] && this.filterForm.controls['programmaticPartner'].value) {
      if (this.filterForm.controls['programmaticPartner'].value.length > 1) {
        this.selectedProgrammaticPartner = this.filterForm.controls['programmaticPartner'].value.length + ' Indirect Partners';
      } else {
        this.selectedProgrammaticPartner = this.filterForm.controls['programmaticPartner'].value[0].name === 'All' ? this.filterForm.controls['programmaticPartner'].value[0].name + ' Indirect Partners' : this.filterForm.controls['programmaticPartner'].value[0].name;
      }
      let programmaticPartners = this.filterForm.controls['programmaticPartner'].value;
      // Make defaultParams for each of the years and call the API.
      if (programmaticPartners[0].name === 'All') {
        this.apiService.getProgrammaticPartners().subscribe(res => {
          if (res && res.results) {
            let params = Object.assign({}, this.defaultParams);
            params.report_parameters.date_range.start_date = this.startDateRange;
            params.report_parameters.date_range.end_date = this.endDateRange;
            ProgrammaticUtlity.checkForCalculated_metrics(params,this.selectedMetric);
            let report_filters = [];
            res.results.forEach((partner, index) => {
              this.selecteProgPartnerArr.push(partner);
              params.report_parameters.dimension_filters = [];
              let filter = {
                'field': 'partner__name',
                'value': partner.name,
                'operator_string': '=',
                'include': true
              }
              report_filters.push(filter);
              if(res.results.length === index+1) {
                this.defaultParams.report_parameters.dimension_filters = [
                  {
                    'filters': report_filters,
                    "operator_string": "or"
                  }
                ]
                this.getData(params, this.selecteProgPartnerArr, res.results.length);
              }
            });
          }
          this.cdr.detectChanges();
        });
      } else {
        let params = Object.assign({}, this.defaultParams);
        params.report_parameters.date_range.start_date = this.startDateRange;
        params.report_parameters.date_range.end_date = this.endDateRange;
        ProgrammaticUtlity.checkForCalculated_metrics(params,this.selectedMetric);

        let totalProgLength = 0;
        let report_filters = [];
        if (!this.expand) {
          totalProgLength = programmaticPartners.length < 5 ? programmaticPartners.length : 5;
        } else {
          totalProgLength = programmaticPartners.length;
        }
        for (let i = 0; i < totalProgLength; i++) {
          this.selecteProgPartnerArr.push(programmaticPartners[i]);
          params.report_parameters.dimension_filters = [];
          let filter = {
            'field': 'partner__name',
            'value': programmaticPartners[i].name,
            'operator_string': '=',
            'include': true
          }
          report_filters.push(filter);
        }
        this.defaultParams.report_parameters.dimension_filters = [
          {
            'filters': report_filters,
            "operator_string": "or"
          }
        ]
        this.getData(params, this.selecteProgPartnerArr, totalProgLength);
        if (totalProgLength !== programmaticPartners.length && !this.expand) {
          this.filterForm.controls['programmaticPartner'].setValue(this.selecteProgPartnerArr);
          this.selectedProgrammaticPartner = this.selecteProgPartnerArr.length + ' programmatic partners';
        }
      }
    } else {
      this.apiService.getProgrammaticPartners().subscribe(res => {
        if (res && res.results) {
          let progPartner = [];
          let params = Object.assign({}, this.defaultParams);
          params.report_parameters.date_range.start_date = this.startDateRange;
          params.report_parameters.date_range.end_date = this.endDateRange;
          ProgrammaticUtlity.checkForCalculated_metrics(params,this.selectedMetric);
          let progLength = res.results.length < 5 ? res.results.length : 5;
          let report_filters = [];
          res.results.forEach((partner, index) => {
            if (index <= 4) {
              progPartner.push(partner);
              params.report_parameters.dimension_filters = [];   
              let filter = {
                'field': 'partner__name',
                'value': partner.name,
                'operator_string': '=',
                'include': true
              }
              report_filters.push(filter);
            }
            if (index + 1 === res.results.length) {
              params.report_parameters.dimension_filters = [
                {
                  'filters': report_filters,
                  "operator_string": "or"
                }
              ]
              this.getData(params, progPartner, progLength);
              this.filterForm.controls['programmaticPartner'].setValue(progPartner);
              this.selectedProgrammaticPartner = this.filterForm.controls['programmaticPartner'].value.length + ' programmatic partners';
            }
          });
        }
        this.cdr.detectChanges();
      });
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
    this.dateRangeReset.emit(true);
  }

  setDaysValue(option) {
    let date_range_value = [new Date(), new Date()];
    switch (true) {
      case ((option === '7') || (option === '15') || (option === '30')):
        date_range_value[1] = toDate(date_range_value[1]);
        date_range_value[0] = subDays(toDate(date_range_value[1]), Number(option - 1));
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
      this.revenueGraphOptions.height = '598px';
      this.tooltipOffset = -127;
      let selectedValues = this.filterForm.controls['programmaticPartner'].value;
      this.filterField = [
        new MultiSelectCheckboxDropdownSmallFieldSharedModule({
          key: 'programmaticPartner',
          label: 'programmaticPartner',
          url: `adservers/programmatic_template_partner/?fields=id,name&show_in_report=True&`,
          placeHolder: `Search`,
          maxCheckAble: 1000,
          options: { 'id': 0, 'name': 'All' }
        })
      ];
      this.filterForm = this.fieldCS.toFormGroup(this.filterField);
      this.filterForm.controls['programmaticPartner'].setValue(selectedValues);
    } else {
      this.revenueGraphOptions.height = '265px';
      this.tooltipOffset = -127;
      let selectedValues = this.filterForm.controls['programmaticPartner'].value;
      this.filterField = [
        new MultiSelectCheckboxDropdownSmallFieldSharedModule({
          key: 'programmaticPartner',
          label: 'programmaticPartner',
          url: `adservers/programmatic_template_partner/?fields=id,name&show_in_report=True&`,
          placeHolder: `Search`,
          maxCheckAble: 5,
          options: ''
        })
      ];
      this.filterForm = this.fieldCS.toFormGroup(this.filterField);
      if (selectedValues[0].name !== 'All') {
        this.filterForm.controls['programmaticPartner'].setValue(selectedValues);
      }
    }
    this.resultArrived = false;
    this.changeLabels();
  }

  getData(passedParams, programmaticPartners, totalLength) {
    this.startTime = new Date().getTime();
    let dateRangeCount;
    if (this.selectedDateRange.value === 'MTD') {
      dateRangeCount = (differenceInCalendarDays(new Date(this.endDateRange),new Date(this.startDateRange)) + 1);
    } else {
      dateRangeCount = Number(this.selectedDateRange.value);
    }
    this.apiService.getProgrammaticSalesMetrics(passedParams).subscribe(result => {
      programmaticPartners.forEach(partner => {
        let partnerData = result.results.filter(el => {if(el.partner__name === partner.name) {return el}});
        this.totalDataFecth += 1;
        let newGraphLabels = [];
        /* If this is the first graph, add labels */
        if (this.revenueGraphData.labels.length === 0) {
          // Get the current year and add all days.
  
          for (let i = 0; i <= dateRangeCount - 1; i++) {
            let date = new Date(this.endDateRange);
            let label = sub(new Date(date), { days: i });
            this.revenueGraphLabels.push(format(label, 'yyyy-MM-dd'));
            newGraphLabels.push(format(label, 'yyyy-MM-dd'));
          }
          this.revenueGraphData.labels = newGraphLabels.reverse();
          this.revenueGraphLabels = this.revenueGraphLabels.reverse();
        }
        let revenueGraphList = [];
        if (partnerData) {
          if(partnerData.length > 0) {
            revenueGraphList = new Array(this.revenueGraphData.labels.length).fill(0);
            let firstIndexData = 0;
            partnerData.reverse().forEach((res,partnerDataIndex) => {
              let index = this.revenueGraphLabels.findIndex(y => y === res['day']);
              if (index > -1) {
                revenueGraphList[index] = Number(res[this.selectedMetric.apiKey]);
                if( partnerDataIndex === 0 ) {
                   firstIndexData = index;
                }
                if(partnerData.length === partnerDataIndex + 1) {
                  revenueGraphList = revenueGraphList.slice(0,index + 1);
                  revenueGraphList.forEach((el,index) => {
                     if(index < firstIndexData) {
                      revenueGraphList[index] = 'null';
                     }
                  });
                }
              }
            });
          } else {
            revenueGraphList = new Array(this.revenueGraphData.labels.length).fill('null');
          }
        }
  
        this.revenueGraphData.series.push({ "name": partner.name, "actualData": revenueGraphList, "data": revenueGraphList });
  
        // Temp array of all values to get max currency
        let temp = [];
        this.revenueGraphData.series.forEach(series => {
          series.actualData.forEach(el => {
            if(el !== 'null') {
            temp.push(el);
            }
          });
        });
        /* Chart Ticks */
        this.max_currency = Math.max.apply(null, temp);
        this.max_currency = NumberFormat.nFormatter(this.max_currency, 0, this.currencyFormat);
  
        // Recalculate max currency
        this.revenueGraphData.series.forEach(series => {
          series.data = series.actualData.map(el => { 
            if(el !== 'null') {
              return Number(NumberFormat.nFormatter(el, 2, this.currencyFormat, this.max_currency.si));
            }
          });
        });
  
        // Vertical Hint
        this.revenueGraphOptions.plugins.push(
          ChartistVerticalHint({
            valueSuffix: ' ' + this.max_currency.symbol,
            seriesLabel: [],
            customSelector: 'programmatic',
            class: 'programmatic',
            verticalhintOffset: { x: -20, y: this.tooltipOffset }
          })
        )
        this.revenueGraphOptions.axisY = {
          labelInterpolationFnc: (value) => {
            let str_value = value.toString();
            if (str_value.length > 4) {
              str_value = str_value.substring(0, str_value.length - 1);
            }
            return `<span class ="programmatic-label ct-label ct-vertical ct-start">${str_value} ${this.max_currency.symbol}</span>`;
          }
        }
        this.XAxisLabelMonth = '';
        this.revenueGraphOptions.axisX = {
          labelInterpolationFnc: (value) => {
            return this.getXAxisLabel(value);
          }
        }
  
        // Check for empty 
        if (partnerData.length === 0) {
          this.resultTotal = this.resultTotal + 1;
        }
  
        if (this.resultTotal === this.revenueGraphData.series.length) {
          this.resultEmpty = true;
        } else {
          this.resultEmpty = false;
        }
        if (totalLength === this.totalDataFecth) {
          this.revenueGraphData.series.sort((a, b) => b.name - a.name);
          this.resultArrived = true;
          this.initialLoad = true;
          this.disabled = false;
          this.isResultArrived.emit(true);
          this.selectedParams.emit({
            'selectedDateRange': this.dateRange, 'selectedMetric': this.selectedMetric,
            'selectedProgrammaticPartner': this.filterForm.controls['programmaticPartner'].value,
            'startDateRange': this.startDateRange, 'endDateRange': this.endDateRange
          });
          setTimeout(res => {
            this.revenueGraphData.series.forEach(series => {
              this.getChartColor(series);
            });
            this.cdr.detectChanges();
          },100);
        }
      });
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    });
  }

  getXAxisLabel(value) {
    if (value) {
      if (this.XAxisLabelMonth !== new Date(value).getMonth()) {
        this.XAxisLabelMonth = new Date(value).getMonth();
        return `<span class ="ct-label ct-horizontal ct-end" id="${value}">${new Date(value).getDate()}</span>
      <span class ="ct-label ct-horizontal ct-end mt-1 text-nowrap" id="${value}">${format(new Date(value), "MMM ' ''").concat(format(new Date(value), 'yy'))}</span>`;
      } else {
        return `<span class ="ct-label ct-horizontal ct-end text-nowrap" id="${value}">${new Date(value).getDate()}</span>`;
      }
    }
  }

  setDateRange() {
    this.startDateRange = this.setDaysValue(this.selectedDateRange.value).split(',')[0];
    this.endDateRange = this.setDaysValue(this.selectedDateRange.value).split(',')[1];
    this.dateRange = `(${format(new Date(this.startDateRange), "dd MMM' ''").concat(format(new Date(this.startDateRange), 'yy'))} - ${format(new Date(this.endDateRange), "dd MMM' ''").concat(format(new Date(this.endDateRange), 'yy'))})`;
  }

  actionPerformed(dir) {
    if (dir === 'prevDateRange') {
      this.disableNextRangeButton = false;
      let date_range_value;
      if (this.selectedDateRange.value === 'MTD') {
        let startRange = new Date(new Date(this.startDateRange).setMonth(new Date(this.startDateRange).getMonth() - 1));
        date_range_value = [startRange, new Date(startRange.getFullYear(), startRange.getMonth() + 1, 0)];
      } else {
        date_range_value = [subDays(toDate(new Date(this.startDateRange)), Number(this.selectedDateRange.value) - 1), toDate(new Date(this.startDateRange))];
      }
      date_range_value = date_range_value.slice();
      this.startDateRange = this.getFormValue(date_range_value).split(',')[0];
      this.endDateRange = this.getFormValue(date_range_value).split(',')[1];
      this.dateRange = `(${format(new Date(this.startDateRange), "dd MMM' ''").concat(format(new Date(this.startDateRange), 'yy'))} - ${format(new Date(this.endDateRange), "dd MMM' ''").concat(format(new Date(this.endDateRange), 'yy'))})`;
      this.changeLabels();
    } else if (dir === 'nextDateRange' && (this.isFormValid() || !this.disableNextRangeButton)) {
      let date_range_value;
      if (this.selectedDateRange.value === 'MTD') {
        let startRange = new Date(new Date(this.startDateRange).setMonth(new Date(this.startDateRange).getMonth() + 1));
        let endRange = startRange.getMonth() === new Date().getMonth() && startRange.getFullYear() === new Date().getFullYear() ? new Date() : new Date(startRange.getFullYear(), startRange.getMonth() + 1, 0);
        date_range_value = [startRange,endRange];
      } else {
        date_range_value = [toDate(new Date(this.endDateRange)), addDays(toDate(new Date(this.endDateRange)), Number(this.selectedDateRange.value) - 1)];
      }
      date_range_value = date_range_value.slice();
      this.startDateRange = this.getFormValue(date_range_value).split(',')[0];
      this.endDateRange = this.getFormValue(date_range_value).split(',')[1];
      this.dateRange = `(${format(new Date(this.startDateRange), "dd MMM' ''").concat(format(new Date(this.startDateRange), 'yy'))} - ${format(new Date(this.endDateRange), "dd MMM' ''").concat(format(new Date(this.endDateRange), 'yy'))})`;
      this.changeLabels();
    }
  }

  getChartColor(series) {
    let chartRef = Array.from(document.getElementsByClassName('ct-series') as HTMLCollectionOf<HTMLElement>)
    for (let i = 0; i <= chartRef.length - 1; i++) {
      if (chartRef[i].getAttribute('ct:series-name') === series.name) {
        if(!chartRef[i].classList.contains((series.name).replace(/\s/g, '_'))) {
          chartRef[i].classList.add((series.name).replace(/\s/g, '_'));
        }
        series['background-color'] = getComputedStyle((chartRef[i].firstChild as HTMLElement)).stroke;
        return series;
      }
    }
  }

  isFormValid() {
    if (this.filterForm && this.filterForm.controls &&
      this.filterForm.controls['programmaticPartner'] && this.filterForm.controls['programmaticPartner'].value) {
      if (this.filterForm.controls['programmaticPartner'].value.length === 0) {
        this.selectedProgrammaticPartner = this.filterForm.controls['programmaticPartner'].value.length + ' Indirect Partners';
        this.isProgFormValid.emit(true);
        return true;
      } else {
        if (this.filterForm.controls['programmaticPartner'].value.length > 1) {
          this.selectedProgrammaticPartner = this.filterForm.controls['programmaticPartner'].value.length + ' Indirect Partners';
        } else {
          this.selectedProgrammaticPartner = this.filterForm.controls['programmaticPartner'].value[0].name === 'All' ? this.filterForm.controls['programmaticPartner'].value[0].name + ' Indirect Partners' : this.filterForm.controls['programmaticPartner'].value[0].name;
        }
        this.isProgFormValid.emit(false);
        return false;
      }
    }
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Indirect Data', this.isExpanded, this.startTime, this.endTime);
  }
}
