import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import * as Chartist from 'chartist';
import { IBarChartOptions } from 'chartist';
import { ChartType, ChartEvent } from 'ng-chartist';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input.field';
import { ApiService } from 'src/app/_services/api.service';
import * as ChartistHTMLLabels from 'chartist-plugin-htmllabels';
import * as ChartistTooltip from '../../../../../assets/js/chartist-plugin-tooltip';
import { UtilsService } from 'src/app/_services/utils.service';
import { addDays, differenceInCalendarDays, format, sub, subDays, toDate } from 'date-fns/esm';
import { NumberFormat } from 'src/app/_utility/NumberFormat';

import * as ChartistVerticalHint from '../../../../../assets/js/chartist-plugin-verticalhint';
import { PrefrencesService } from 'src/app/_services/preferences.service';

@Component({
  selector: 'app-stack-bar-chart',
  templateUrl: './stack-bar-chart.component.html',
  styleUrls: ['./stack-bar-chart.component.scss']
})
export class StackBarChartComponent implements OnInit {
  type: ChartType = 'Bar';
  @Input() currentTab;
  @Input() pageId;
  @Input() externalData;
  @Output() public expandable = new EventEmitter<Boolean>();
  isExpandable = false;
  passedParams = {};
  maxCurrency: any;
  metricsArr = [];
  max_currency: any;
  initialLoad: boolean = false;
  resultEmpty: boolean = true;
  currencyFormat: string;
  tooltipMetric = '';
  yAxisDiff;

  revenueGraphData = { series: [], labels: [] };
  revenueGraphOptions: IBarChartOptions = {
    height: '600px',
    width: '100%',
    seriesBarDistance: 25,
    stackBars: true,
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
      tooltipFnc: (meta, y, index, extraData) => {
        if (y) {
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.visibility = 'visible';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.width = '200px';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.height = '80px';
          document.querySelector<HTMLElement>('.prog-db-tooltip').style.padding = '16px';
          return this.getTooltip(y, meta, index, extraData);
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
      let lower_line = Array.from(document.querySelectorAll('.stack-bar-chart-wrapper .ct-grid.ct-vertical') as NodeListOf<any>)[0];
      let lower_line_next = Array.from(document.querySelectorAll('.stack-bar-chart-wrapper .ct-grid.ct-vertical') as NodeListOf<any>)[1];

      let left_line = Array.from(document.querySelectorAll('.stack-bar-chart-wrapper .ct-grid.ct-horizontal') as NodeListOf<any>)[0];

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
        lower_line.style.opacity = '0.25'
      }
      if (left_line) {
        left_line.style.strokeDasharray = '0';
        left_line.style.opacity = '0.25'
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
  currentMax: number = 15;
  startDateRange;
  endDateRange;
  currentStartDateRange;
  currentEndDateRange;
  revenueGraphLabels = [];
  XAxisLabelMonth;
  disableNextRangeButton = false;
  disablePreviousRangeButton = true;
  chartData;
  diffInDateRange;
  resultArrived = false;
  toolTipMetricsDict = {};
  extraParamsForChart = {};

  constructor(private apiService: ApiService,
    private utilsService: UtilsService,
    private preference: PrefrencesService) {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.currentTab && changes.currentTab.currentValue !== undefined) {
      if (this.currentTab.meta && this.currentTab.meta['chartParams']) {
        this.initialLoad = true;
        this.passedParams = this.currentTab.meta['chartParams'];
        if (this.pageId && this.externalData) {
          if (this.passedParams && this.passedParams['url']) {
            this.startDateRange = this.externalData['startDate'];
            this.endDateRange = this.externalData['endDate'];
            if (this.currentTab.meta['chartColorParams']) {
              if (typeof (this.currentTab.meta['chartColorParams'] === 'Object')) {
                Object.keys(this.currentTab.meta['chartColorParams']).forEach(key => {
                  document.documentElement.style.setProperty(`--${key}`, this.currentTab.meta['chartColorParams'][key]);
                });
              }
            }
            this.currencyFormat = this.currentTab.meta['currencyFormat'] ? this.currentTab.meta['currencyFormat'] : 'en-US';
            this.toolTipMetricsDict = this.currentTab.meta['toolTipMetrics'] ? this.currentTab.meta['toolTipMetrics'] : {};
            let nextDateRangeValue = addDays(toDate(new Date(this.startDateRange)), Number(this.currentMax) - 1);
            let diff = (differenceInCalendarDays(new Date(this.endDateRange), new Date(nextDateRangeValue)));
            if (diff <= 0) {
              this.disableNextRangeButton = true;
            }
            this.diffInDateRange = (differenceInCalendarDays(new Date(this.endDateRange), new Date(this.startDateRange)) + 1);
            if (this.currentTab?.meta?.['extraParamForm']?.['checkForChangeInParam'] && this.currentTab?.meta?.['extraParamForm']?.['paramKey']) {
              const key = this.currentTab.meta['extraParamForm']['paramKey'];
              const defaultParamValue = this.currentTab.meta['extraParamForm']['defaultParamValue'] ? this.currentTab.meta['extraParamForm']['defaultParamValue'] : {};
              this.extraParamsForChart = defaultParamValue;
            } 
            this.getMetricData(this.startDateRange, this.endDateRange);
          }
        }

      }
    }
  }

  getMetricData(startDateRange, endDateRange) {
    if (this.pageId && this.externalData) {
      if (this.passedParams && this.passedParams['url']) {
        this.resultArrived = false;
        this.initialLoad = true;
        this.metricsArr = this.passedParams['metrics']  ? this.passedParams['metrics'] : [];
        this.revenueGraphData.series = [];
        this.revenueGraphData.labels = [];
        this.revenueGraphLabels = [];
        let params = this.passedParams['params']  ? this.passedParams['params'] : {};
        if(this.extraParamsForChart) {
            params  = {...params,...this.extraParamsForChart};
        }
        let dateRangeCount = (differenceInCalendarDays(new Date(endDateRange), new Date(startDateRange)) + 1);
        let dateRangeParam = {};
        if(this.passedParams['isDateRangeFilter'] && startDateRange && endDateRange) {
          dateRangeParam['length'] = dateRangeCount;
          dateRangeParam['date__range'] = startDateRange + ',' + endDateRange;
        }
        this.apiService.getBaseURL(this.passedParams['url'] + this.pageId + '&' + this.apiService.toQueryParams(params) + '&' + this.apiService.toQueryParams(dateRangeParam)).subscribe({ next: res => {
          this.resultArrived = true;
          if (res && res.results && Array.isArray(res.results)) {
            if (res.results.length === 0) {
              this.resultEmpty = true;
            } else {
              this.resultEmpty = false;
              let newGraphLabels = [];
              /* If this is the first graph, add labels */
              if (this.revenueGraphData.labels.length === 0) {
                // Get the current year and add all days.
                for (let i = 0; i <= dateRangeCount - 1; i++) {
                  let date = new Date(endDateRange);
                  let label = sub(new Date(date), { days: i });
                  this.revenueGraphLabels.push(format(label, 'yyyy-MM-dd'));
                  newGraphLabels.push(format(label, 'yyyy-MM-dd'));
                }
                this.revenueGraphData.labels = (newGraphLabels.reverse()).slice(0, this.isExpandable ? this.currentMax : this.currentMax);
                this.revenueGraphLabels = (this.revenueGraphLabels.reverse()).slice(0, this.isExpandable ? this.currentMax : this.currentMax);;
                this.currentStartDateRange = this.revenueGraphLabels[0];
                this.currentEndDateRange = this.revenueGraphLabels[this.revenueGraphLabels.length - 1];
              }
              let revenueGraphList = [];
              for (let i = 0; i <= this.metricsArr.length - 1; i++) {
                revenueGraphList[i] = (new Array(this.revenueGraphData.labels.length).fill(0));
              }

              this.revenueGraphData.labels.forEach((label, graphIndex) => {
                const dataIndex = res.results.findIndex(el => el && el['date'] === label);
                if(dataIndex > -1) {
                  let metricsData = Object.assign({}, res.results[dataIndex] ? res.results[dataIndex] : {});
                  this.setMaxData(this.passedParams, metricsData, 'chart');
                  metricsData["day"] = label;
                  this.metricsArr.forEach((metric, metricIndex) => {
                    if(res.results[dataIndex] && res.results[dataIndex][metric]) {
                      metricsData[metric] = metricsData[metric];
                      const data = { meta: metricsData, value: Number(metricsData[metric]), 'extraData': metricsData };
                      revenueGraphList[metricIndex][graphIndex] = data;
                    }
                  });
                }
              });
              this.revenueGraphData.series = revenueGraphList;
              // Temp array of all values to get max currency
              let temp = [];
              this.revenueGraphData.series.forEach(series => {
                if (series && Array.isArray(series)) {
                  series.forEach(el => {
                    if (el && el.value && el.value !== 'null') {
                      temp.push(Number(el.value));
                    }
                  });
                }
              });

              // /* Chart Ticks */
              this.max_currency = Math.max.apply(null, temp);
              this.max_currency = NumberFormat.nFormatter(this.max_currency, 0, this.currencyFormat);
              // Recalculate max currency
              this.revenueGraphData.series.forEach(series => {
                if (series && Array.isArray(series)) {
                  series.forEach(el => {
                    if (el && el.value && el.value !== 'null') {
                      el.value = Number(NumberFormat.nFormatter(el.value, 2, this.currencyFormat, this.max_currency.si));
                    }
                  });
                }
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
                  return `<span class ="programmatic-label ct-label ct-vertical ct-start text-nowrap">${str_value} ${this.max_currency.symbol}</span>`;
                }
              }
              this.XAxisLabelMonth = '';
              this.revenueGraphOptions.axisX = {
                labelInterpolationFnc: (value) => {
                  return this.getXAxisLabel(value);
                }
              }
            }
          }
        }, error: err => {
          this.initialLoad = true;
          this.resultEmpty = true;
        }});
      }
    }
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

  getTooltip(value, meta, index, extraData) {
    if (this.metricsArr && Array.isArray(this.metricsArr)) {
      if (meta && meta.includes('&quot')) {
        meta = JSON.parse(meta.replace(/&quot;/g, '"'));
        meta = meta && meta['data'] ? meta['data'] : meta;
        this.setMaxData(this.passedParams, meta, 'tooltip');
      }
      let metricHTML = '';
      this.metricsArr.forEach(metric => {
        const formatedValue = (Number(NumberFormat.nFormatter(meta[metric], 2, this.currencyFormat, this.max_currency.si)))
        metricHTML += `<div class="d-flex flex-row justify-content-between">
                        <div class="text-nowrap sbh-10 mb-1 text-uppercase" style="color:#8C93B8">${this.toolTipMetricsDict[metric] ? this.toolTipMetricsDict[metric] : metric}</div>
                        <div class="text-nowrap sbh-12 fw-400 pww-color mb-1 text-right">${formatedValue + ' ' + this.max_currency.symbol}</div>
                    </div>`;
      });
      let finalHTML = `<div class="d-flex flex-column" style="z-index:100000 !important">
                        <span class="prog-db-tooltip-text-class pww-color t-10 fw-400 text-nowrap mb-2">${new Date(meta['day']).getDate()} ${format(new Date(meta['day']), "MMM ' ''").concat(format(new Date(meta['day']), 'yy'))}</span>
                        ${metricHTML}
                    </div>`;
      return finalHTML;
    } else {
      return value + ' ' + this.max_currency.symbol + `<br><span class="prog-db-tooltip-text-class text-nowrap">${this.tooltipMetric}</span>`;
    }
  }

  getFormValue(date_range) {
    return new Date(date_range[0].getTime() - date_range[0].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0] + "," + new Date(date_range[1].getTime() - date_range[1].getTimezoneOffset() * 60 * 1000).toISOString().split('T')[0];
  }

  actionPerformed(dir) {
    if (dir === 'prevDateRange') {
      if (!this.disablePreviousRangeButton) {
        this.disableNextRangeButton = false;
        let date_range_value;
        date_range_value = [subDays(toDate(new Date(this.currentStartDateRange)), Number(this.currentMax)), subDays(toDate(new Date(this.currentStartDateRange)), 1)];
        date_range_value = date_range_value.slice();
        let startDateRange = this.getFormValue(date_range_value).split(',')[0];
        let endDateRange = this.getFormValue(date_range_value).split(',')[1];
        if (startDateRange === this.startDateRange) {
          this.disablePreviousRangeButton = true;
        }
        this.getMetricData(startDateRange, endDateRange);
      }
    } else if (dir === 'nextDateRange') {
      if (!this.disableNextRangeButton) {
        this.disablePreviousRangeButton = false;
        let date_range_value;
        date_range_value = [addDays(toDate(new Date(this.currentEndDateRange)), 1), addDays(toDate(new Date(this.currentEndDateRange)), Number(this.currentMax))];
        date_range_value = date_range_value.slice();
        let startDateRange = this.getFormValue(date_range_value).split(',')[0];
        let endDateRange = this.getFormValue(date_range_value).split(',')[1];
        let diff = (differenceInCalendarDays(new Date(this.endDateRange), new Date(endDateRange)));
        if (diff < 0) {
          this.disableNextRangeButton = true;
          endDateRange = this.endDateRange;
        }
        this.getMetricData(startDateRange, endDateRange);
      }
    }
  }

  isExpandableEvent(event) {
    this.expandable.emit(event);
    this.isExpandable = event;
    this.initialLoad = false;
    this.revenueGraphData = { series: [], labels: [] };
    this.revenueGraphLabels = [];
    this.resultEmpty = true;
    this.getMetricData(this.currentStartDateRange, this.currentEndDateRange);
  }

  setExtraParamsForChart(params) {
    if (params && JSON.stringify(params) !== JSON.stringify(this.extraParamsForChart)) {
      this.extraParamsForChart = params;
      this.getMetricData(this.currentStartDateRange, this.currentEndDateRange);
    }
  }

  setMaxData(passedParams, metricsData, type) {
    const maxKey = passedParams['maxKey'] ? passedParams['maxKey'] : '';
    const minKey = passedParams['minKey'] ? passedParams['minKey'] : '';
    if (maxKey && minKey && !isNaN(metricsData[maxKey]) && !isNaN(metricsData[minKey])) {
      metricsData[maxKey] = (type === 'chart') ? Number(metricsData[maxKey]) - Number(metricsData[minKey]) : Number(metricsData[maxKey]) + Number(metricsData[minKey]);
      return metricsData;
    }
  }

  ngOnDestroy() {
    if(document.querySelector<HTMLElement>('.prog-db-tooltip')) {
      document.querySelector<HTMLElement>('.prog-db-tooltip').style.visibility = 'hidden';
      document.querySelector<HTMLElement>('.prog-db-tooltip').style.width = '0';
      document.querySelector<HTMLElement>('.prog-db-tooltip').style.height = '0';
      document.querySelector<HTMLElement>('.prog-db-tooltip').style.padding = '0';
    }
  }
}
