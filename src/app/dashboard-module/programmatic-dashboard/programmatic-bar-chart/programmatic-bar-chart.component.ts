import { Component, ChangeDetectorRef, Output, EventEmitter, Input, SimpleChanges } from '@angular/core';
import { ChartType, ChartEvent } from 'ng-chartist';
import { UntypedFormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input.field';
import { toDate, format, differenceInCalendarDays, addDays, subDays } from 'date-fns/esm';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { FormatCurrencyPipe } from 'src/app/_pipes/FormatCurreny/format-currency.pipe';
import { MultiSelectCheckboxDropdownSmallField as MultiSelectCheckboxDropdownSmallFieldSharedModule } from '../../../shared-module/custom-forms/multi-select-checkbox-dropdown-small/multi-select-checkbox-dropdown-small.field';
import { IBarChartOptions } from 'chartist';
import * as Chartist from 'chartist';
import * as ChartistTooltip from '../../../../assets/js/chartist-plugin-tooltip';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import * as ChartistHTMLLabels from 'chartist-plugin-htmllabels';
import { ProgrammaticUtlity } from './../programmatic.utility';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-programmatic-bar-chart',
  templateUrl: './programmatic-bar-chart.component.html',
  styleUrls: ['./programmatic-bar-chart.component.scss']
})
export class ProgrammaticBarChartComponent {
  type: ChartType = 'Bar';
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
  revenueGraphOptions: IBarChartOptions = {
    height: '298px',
    width: '100%',
    seriesBarDistance: 25,
    axisX: {
      showGrid: true,
      labelInterpolationFnc: function (value) {
        if (value === null) {
          return ''
        }
        if (value.length > 8)
          return `<div><span class ="ct-label ct-horizontal ct-end text-nowrap chart-tooltip top-30"
        id="${value}">${value.substring(0, 5).concat('...', value.substring(value.length - 3, value.length))}</span></div>`;
        else
          return `<span class ="ct-label ct-horizontal ct-end text-nowrap">${value}</span>`;
      }
    },
    plugins: [ChartistTooltip({
      class: 'prog-db-tooltip',
      anchorToPoint: true,
      appendToBody: true,
      tooltipFnc: (meta, y, index) => {
        if (y) {
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.visibility = 'visible';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.width = '104px';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.height = '67px';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.padding = '16px';
          return y + ' ' + this.maxCurrency.symbol + `<br><span class="prog-db-tooltip-text-class text-nowrap">${this.tooltipMetric}</span>`;
        } else {
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.visibility = 'hidden';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.width = '0';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.height = '0';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.padding = '0';
        }
      }
    }),
    ChartistHTMLLabels()]
  };

  revenueGraphEvents: ChartEvent = {
    draw: (data) => {
      /* Set lower line to solid dash */
      let lower_line = Array.from(document.querySelectorAll('.programmatic-chart .ct-grid.ct-vertical') as NodeListOf<any>)[0];
      let lower_line_next = Array.from(document.querySelectorAll('.programmatic-chart .ct-grid.ct-vertical') as NodeListOf<any>)[1];
      if (lower_line && lower_line_next) {
        this.yAxisDiff = Number(lower_line.getAttribute("y2")) - Number(lower_line_next.getAttribute("y1"));
        if (this.yAxisDiff) {
          let yLabelRef = Array.from(document.querySelectorAll('.programmatic-label'));
          for (let i = 0; i <= yLabelRef.length - 1; i++) {
            if (i === yLabelRef.length - 1) {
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
      if (data.type === 'bar' && data.value.y > 0) {
        data.group.append(new Chartist.Svg('rect', {
          'ct:index': data.index,
          x: data.x2 - 11,
          y: data.y2 - 2,
          height: 3,
          width: 22,
          rx: 2,
          ry: 2,
          fill: ''
        }, 'ct-bar-top'));
      }
    }
  }

  tooltipOffset: Number = -112;
  maxCheckAble = 5;
  options = { 'id': 0, 'name': 'All' };
  dateRange;
  disabled = false;
  disableNextRangeButton = false;
  selecteProgPartnerArr = [];
  defaultParams = {
    'report_parameters': {
      'date_range': {
        'start_date': '',
        'end_date': ''
      },
      'dimensions': [
        "partner__name"
      ],
      'dimension_filters': [],
      'metrics': [this.selectedMetric.value],
      "meta_in_response": "True",
      'pagination': {
        'limit': 5,
        'offset': 0
      }
    }
  }
  maxCurrency: any;
  currentMax: number = 0;
  startDateRange;
  endDateRange;
  rightOffsetLimitReached = false;
  leftOffsetLimitReached = false;
  isRightIconHidden = false;
  isLeftIconHidden = false;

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
        maxCheckAble: 1000,
        options: { 'id': 0, 'name': 'All' }
      })
    ];
    this.filterForm = this.fieldCS.toFormGroup(this.filterField);
    this.filterForm.controls['programmaticPartner'].setValue([{ 'id': 0, 'name': this.selectedProgrammaticPartner, 'value': this.selectedProgrammaticPartner }]);
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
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
      if (changes.overallParams && changes.overallParams.currentValue) {
        // retain selected filters
        this.filterField[0]['toggle'] = true;
        this.selectedMetric = changes.overallParams.currentValue['selectedMetric'];
        this.filterForm.controls['programmaticPartner'].setValue(changes.overallParams.currentValue['selectedProgrammaticPartner']);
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
        this.revenueGraphOptions.height = changes.isExpanded.currentValue ? '589px' : '298px';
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
            maxCheckAble: 1000,
            options: { 'id': 0, 'name': 'All' }
          })
        ];
        this.filterForm = this.fieldCS.toFormGroup(this.filterField);
        this.selectedProgrammaticPartner = 'All';
        this.filterForm.controls['programmaticPartner'].setValue([{ 'id': 0, 'name': this.selectedProgrammaticPartner, 'value': this.selectedProgrammaticPartner }]);

        this.setDateRange();
        this.changeLabels();
      }
    }
  }

  changeLabels() {
    let dimensionFilters = [];
    this.resultArrived = false;
    this.disabled = true;

    // Clear out all series data.
    this.revenueGraphData.series = [];
    this.revenueGraphData.labels = [];
    this.selecteProgPartnerArr = [];
    this.resultTotal = 0;
    this.tooltipMetric = this.selectedMetric.label;
    this.rightOffsetLimitReached = false;
    this.leftOffsetLimitReached = false;
    this.isRightIconHidden = false;
    this.isLeftIconHidden = false;
    if (new Date().getMonth() === new Date(this.endDateRange).getMonth() && new Date().getDate() === new Date(this.endDateRange).getDate()) {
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
            res.results.forEach((partner, index) => {
              this.selecteProgPartnerArr.push(partner.name);
              let filter = {
                'field': 'partner__name',
                'value': partner.name,
                'operator_string': '=',
                'include': true
              }
              dimensionFilters.push(filter);
            });
            this.defaultParams.report_parameters.dimension_filters = [
              {
                'filters': dimensionFilters,
                "operator_string": "or"
              },
            ]
            this.getData(params, this.selecteProgPartnerArr, res.results.length);
          }
          this.cdr.detectChanges();
        });
      } else {
        let params = Object.assign({}, this.defaultParams);
        params.report_parameters.date_range.start_date = this.startDateRange;
        params.report_parameters.date_range.end_date = this.endDateRange;
        ProgrammaticUtlity.checkForCalculated_metrics(params,this.selectedMetric);
        for (let i = 0; i < programmaticPartners.length; i++) {
          this.selecteProgPartnerArr.push(programmaticPartners[i].name);
          let filter = {
            'field': 'partner__name',
            'value': programmaticPartners[i].name,
            'operator_string': '=',
            'include': true
          }
          dimensionFilters.push(filter);
        }
        this.defaultParams.report_parameters.dimension_filters = [
          {
            'filters': dimensionFilters,
            "operator_string": "or"
          }
        ]
        this.getData(params, this.selecteProgPartnerArr, programmaticPartners.length);
      }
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
    this.defaultParams.report_parameters.pagination.offset = 0;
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
    } else {
      this.revenueGraphOptions.height = '298px';
    }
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
    this.resultArrived = false;
    this.changeLabels();
  }

  getData(passedParams, partner, totalLength) {
    this.startTime = new Date().getTime();
    let dateRangeCount;
    if (this.selectedDateRange.value === 'MTD') {
      dateRangeCount = (differenceInCalendarDays(new Date(this.endDateRange), new Date(this.startDateRange)) + 1);
    } else {
      dateRangeCount = Number(this.selectedDateRange.value);
    }

    this.apiService.getProgrammaticSalesMetrics(passedParams).subscribe(result => {
      /* If this is the first graph, add labels */
      let newGraphLabels = [];
      let revenueGraphList = [];

      /* Logic to show empties */
      if (this.filterForm.controls['programmaticPartner'].value[0]['id'] !== 0) {
        this.revenueGraphData.labels = this.selecteProgPartnerArr.filter((el, index) => {
          if (index >= this.defaultParams.report_parameters.pagination.offset && index <= (this.defaultParams.report_parameters.pagination.limit + this.defaultParams.report_parameters.pagination.offset) - 1) {
            return el;
          }
        });
      } else {
        this.revenueGraphData.labels = this.selecteProgPartnerArr.filter((el, index) => {
          if (index >= this.defaultParams.report_parameters.pagination.offset && index <= (this.defaultParams.report_parameters.pagination.limit + this.defaultParams.report_parameters.pagination.offset) - 1) {
            return el;
          }
        });
      }
      if (this.revenueGraphData.labels.length === 0) {
        /* Check if labels are there */
        if (newGraphLabels.length > 0) {
          revenueGraphList = new Array[newGraphLabels.length].fill(0);
          this.revenueGraphData.labels.forEach(label => {
            let index = result.results.findIndex(x => x[this.selectedMetric.apiKey]);
            if (index > -1) {
              revenueGraphList[index] = result.results[index][this.selectedMetric.apiKey];
            }
          })
        } else {
          if (result.results.length > 0) {
            revenueGraphList = result.results.map(x => x[this.selectedMetric.apiKey]);
            newGraphLabels = result.results.map(x => x['partner__name']);
            this.revenueGraphData.labels = newGraphLabels;
          } else {
            this.revenueGraphData.labels = this.selecteProgPartnerArr;
          }
        }
      } else {
        revenueGraphList = new Array(this.revenueGraphData.labels.length).fill(0);
        result.results.forEach(x => {
          let index = this.revenueGraphData.labels.findIndex(y => y === x['partner__name']);
          if (index > -1) {
            revenueGraphList[index] = x[this.selectedMetric.apiKey];
          } else {
            revenueGraphList[index] = 'null';
          }
        })
      }
      /* Chart Ticks */
      let max_now = Math.max.apply(null, revenueGraphList);

      if (max_now >= this.currentMax) {
        this.currentMax = max_now;
      }
      this.maxCurrency = NumberFormat.nFormatter(this.currentMax, 0, this.currencyFormat);
      this.revenueGraphData.series.push({ "name": "Prorammatic_partner", "actualData": revenueGraphList });

      this.revenueGraphData.series.forEach(item => {
        item["data"] = item["actualData"].map(el => { return Number(NumberFormat.nFormatter(el, 2, this.currencyFormat, this.maxCurrency.si)) });
      });

      // Sorting Bar graph data in Descending Order
      if(this.revenueGraphData.series.length === 1){
        let labels = this.revenueGraphData.labels;
        let data = this.revenueGraphData.series[0].data;
        let arr = [], r = {};
        for (let i = 0; i < labels.length; i++) {
          r[labels[i]] = data[i];
        }
        arr.push(r);
        arr = this.sortProperties(arr[0]);
        labels = [];
        data = [];
        arr.forEach(item=>{
          labels.push(item[0]);
          data.push(item[1]);
        })
        this.revenueGraphData.labels = labels;
        this.revenueGraphData.series[0].data = data;
      }
      // Sorting Bar graph data in Descending Order
      this.revenueGraphData.series.sort((a, b) => b.name - a.name);
      this.revenueGraphOptions.axisY = {
        labelInterpolationFnc: (value) => {
          let str_value = value.toString();
          if (str_value.length > 4) {
            str_value = str_value.substring(0, str_value.length - 1);
          }
          return `<span class ="programmatic-label ct-label ct-vertical ct-start">${str_value} ${this.maxCurrency.symbol}</span>`;
        }
      }
      // Check for empty
      if (result && result.results && result.results.length === 0) {
        this.resultTotal = this.resultTotal + 1;

      }
      if (this.resultTotal === this.revenueGraphData.series.length) {
        this.resultEmpty = true;
      } else {
        this.resultEmpty = false;
      }


      if (this.defaultParams.report_parameters.pagination.offset + this.defaultParams.report_parameters.pagination.limit >= this.selecteProgPartnerArr.length) {
        this.rightOffsetLimitReached = true;
      }

      if (this.defaultParams.report_parameters.pagination.offset === 0) {
        this.leftOffsetLimitReached = true;
      }

      if (this.defaultParams.report_parameters.pagination.offset === 0 && this.defaultParams.report_parameters.pagination.limit >= this.selecteProgPartnerArr.length) {
        this.isRightIconHidden = true;
        this.isLeftIconHidden = true;
      }

      this.resultArrived = true;
      this.initialLoad = true;
      this.disabled = false;
      this.isResultArrived.emit(true);
      this.selectedParams.emit({
        'selectedDateRange': this.dateRange, 'selectedMetric': this.selectedMetric,
        'selectedProgrammaticPartner': this.filterForm.controls['programmaticPartner'].value,
        'startDateRange': this.startDateRange, 'endDateRange': this.endDateRange
      });
      this.cdr.detectChanges();
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    });
  }

  setDateRange() {
    this.startDateRange = this.setDaysValue(this.selectedDateRange.value).split(',')[0];
    this.endDateRange = this.setDaysValue(this.selectedDateRange.value).split(',')[1];
    this.dateRange = `(${format(new Date(this.startDateRange), "dd MMM' ''").concat(format(new Date(this.startDateRange), 'yy'))} - ${format(new Date(this.endDateRange), "dd MMM' ''").concat(format(new Date(this.endDateRange), 'yy'))})`;
  }

  actionPerformed(dir) {
    if (dir === 'l' && this.defaultParams.report_parameters.pagination.offset > 0) {
      if(!this.leftOffsetLimitReached) {
        this.rightOffsetLimitReached = false;
        this.defaultParams.report_parameters.pagination.offset -= 5;
        this.changeLabels();
      };
    } else if (dir === 'r') {
      if(!this.rightOffsetLimitReached) {
        this.defaultParams.report_parameters.pagination.offset += 5;
        this.changeLabels();
      }
    } else if (dir === 'prevDateRange') {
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
        date_range_value = [startRange, endRange];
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
  
  sortProperties(obj)
  {
    // convert object into array
    var sortable=[];
    for(var key in obj)
      if(obj.hasOwnProperty(key))
        sortable.push([key, obj[key]]); // each item is an array in format [key, value]
    
    // sort items by value
    sortable.sort(function(a, b)
    {
      return b[1]-a[1]; // compare numbers
    });
    return sortable; // array in format [ [ key1, val1 ], [ key2, val2 ], ... ]
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated('Indirect Data', this.isExpanded, this.startTime, this.endTime);
  }
}