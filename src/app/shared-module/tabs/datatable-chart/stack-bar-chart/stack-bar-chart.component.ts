import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges } from '@angular/core';
import { ChartType } from 'ng-chartist';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { addDays, differenceInCalendarDays, format, sub, subDays, toDate } from 'date-fns/esm';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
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
  initOpts = {
    height: "600px",
    maskColor: 'rgba(255, 255, 255, 0.8)',
  };
  options: any = {
    color: ['#826dfa'],
    width: '100%',
    seriesBarDistance: 10,
    tooltip: {
      axisPointer: {
        type: 'none',
        shadowStyle: {
          color: '#228CFF',
          opacity: 0.25
        }
      },
      trigger: 'item',
      backgroundColor: '#11131e',
      borderWidth: 0,
      formatter: (meta: any) => this.getTooltip(meta.data.meta),
      position: (point: any, params: any, dom: any, rect: any, size: any) => {
        let x = point[0];
        let y = point[1];
        let viewWidth = size.viewSize[0];
        let viewHeight = size.viewSize[1];
        let boxWidth = size.contentSize[0];
        let boxHeight = size.contentSize[1];
        let posX = 0;
        let posY = 0;
        if (x >= viewWidth / 2) {
          if (x - boxWidth - 15 > 15) {
            posX = x - boxWidth - 15;
          } else {
            posX = 15;
          }
        } else {
          if (x + 15 > viewWidth - boxWidth - 15) {
            posX = viewWidth - boxWidth - 15;
          } else {
            posX = x + 15;
          }
        }
        if (y >= viewHeight / 2) {
          if (y - boxHeight - 15 > 15) {
            posY = y - boxHeight - 15;
          } else {
            posY = 15;
          }
        } else {
          if (y + 15 > viewHeight - boxHeight - 15) {
            posY = viewHeight - boxHeight - 15;
          } else {
            posY = y + 15;
          }
        }
        return [posX, posY];
      },
      textStyle: {
        fontSize: 10
      }
    },
    grid: {
      left: '1%',
      right: '1%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      axisTick: false,
      data: [],
      axisLabel: {
        fontSize: '10',
        color: '#6C7499',
        interval: 0,
        formatter: (value: string) => {
          return format(new Date(value), "dd MMM");
        }
      },
      axisLine: {
        lineStyle: {
          color: '#6C7499',
          width: 2
        }
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#6C7499',
          type: [2, 10],
          opacity: 0.15
        }
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        fontSize: '10',
        color: '#6C7499',
        formatter: (value: string, index: number) => {
          if (index == 0) {
            return '0';
          } else {
            return `${value} M`;
          }
        }
      },
      splitLine: {
        lineStyle: {
          color: '#6C7499',
          type: [3, 11],
          opacity: 0.45
        }
      },
      splitNumber: 4
    },
    series: [{
      stack: 'stack',
      name: 'Counters',
      type: 'bar',
      barWidth: '30%',
      data: []
    },
    {
      name: 'Counters',
      stack: 'stack',
      color: '#C7B4ED',
      type: 'bar',
      barWidth: '30%',
      data: []
    }
    ]
  };

  revenueGraphData = { series: [], labels: [] };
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
        this.metricsArr = this.passedParams['metrics'] ? this.passedParams['metrics'] : [];
        this.revenueGraphData.series = [];
        this.revenueGraphData.labels = [];
        this.revenueGraphLabels = [];
        let params = this.passedParams['params'] ? this.passedParams['params'] : {};
        if (this.extraParamsForChart) {
          params = { ...params, ...this.extraParamsForChart };
        }
        let dateRangeCount = (differenceInCalendarDays(new Date(endDateRange), new Date(startDateRange)) + 1);
        let dateRangeParam = {};
        if (this.passedParams['isDateRangeFilter'] && startDateRange && endDateRange) {
          dateRangeParam['length'] = dateRangeCount;
          dateRangeParam['date__range'] = startDateRange + ',' + endDateRange;
        }
        this.apiService.getBaseURL(this.passedParams['url'] + this.pageId + '&' + this.apiService.toQueryParams(params) + '&' + this.apiService.toQueryParams(dateRangeParam)).subscribe({
          next: res => {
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
                  if (dataIndex > -1) {
                    let metricsData = Object.assign({}, res.results[dataIndex] ? res.results[dataIndex] : {});
                    this.setMaxData(this.passedParams, metricsData, 'chart');
                    metricsData["day"] = label;
                    this.metricsArr.forEach((metric, metricIndex) => {
                      if (res.results[dataIndex] && res.results[dataIndex][metric]) {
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
              }
            }
            this.options.xAxis.data = this.revenueGraphData.labels;
            this.options.series[0].data = this.revenueGraphData.series[0];
            this.options.series[1].data = this.revenueGraphData.series[1];
          }, error: err => {
            this.initialLoad = true;
            this.resultEmpty = true;
          }
        });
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

  getTooltip(meta: any) {
    if (this.metricsArr && Array.isArray(this.metricsArr)) {
      let metricHTML = '';
      this.metricsArr.forEach((metric, index) => {
        let formatedValue;
        if (metric == 'totalInventory') {
          formatedValue = (Number(NumberFormat.nFormatter((meta[metric] + meta[this.metricsArr[index - 1]]), 2, this.currencyFormat, this.max_currency.si)))
        } else {
          formatedValue = (Number(NumberFormat.nFormatter(meta[metric], 2, this.currencyFormat, this.max_currency.si)))
        }
        metricHTML += `<div class="d-flex flex-row justify-content-between">
                        <div class="text-nowrap sbh-10 mb-1 text-uppercase" style="color:#8C93B8">${this.toolTipMetricsDict[metric] ? this.toolTipMetricsDict[metric] : metric}  </div>
                        <div class="text-nowrap sbh-12 fw-400 pww-color mb-1 text-right"> ${formatedValue + ' ' + this.max_currency.symbol}</div>
                    </div>`;
      });
      let finalHTML = `<div class="d-flex flex-column" style="z-index:100000 !important">
                        <span class="prog-db-tooltip-text-class pww-color t-10 fw-400 text-nowrap mb-2">${new Date(meta['day']).getDate()} ${format(new Date(meta['day']), "MMM ' ''").concat(format(new Date(meta['day']), 'yy'))}</span>
                        ${metricHTML}
                    </div>`;
      return finalHTML;
    } else {
      return meta + ' ' + this.max_currency.symbol + `<br><span class="prog-db-tooltip-text-class text-nowrap">${this.tooltipMetric}</span>`;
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
    if (document.querySelector<HTMLElement>('.prog-db-tooltip')) {
      document.querySelector<HTMLElement>('.prog-db-tooltip').style.visibility = 'hidden';
      document.querySelector<HTMLElement>('.prog-db-tooltip').style.width = '0';
      document.querySelector<HTMLElement>('.prog-db-tooltip').style.height = '0';
      document.querySelector<HTMLElement>('.prog-db-tooltip').style.padding = '0';
    }
  }
}
