import { Component, Input, Output, EventEmitter, OnInit, OnChanges, OnDestroy, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { Utility } from 'src/app/_helper/utils';
import { addDays, addMonths, addYears, differenceInDays, differenceInMonths, differenceInYears, format, isSameMonth } from 'date-fns/esm';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { forkJoin, Observable, Subscription } from 'rxjs';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'dashboard-line-bar-chart',
  templateUrl: './line-bar-chart.component.html',
  styleUrls: ['./line-bar-chart.component.scss']
})
export class LineBarChartComponent implements OnInit, OnChanges, OnDestroy {
  @Output() downloadable = new EventEmitter<any>();
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Output() metricsEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() type: string;
  @Input() subFilter: any;
  @Input() params: any;
  @Input() paramsChanged: number;
  @Input() filtersMixpanel: any;
  @Input() expanded: boolean;
  @Input() download: number;
  @Input() externalData: any[];
  resultArrived = false;
  resultEmpty = false;
  currencyFormat: string;
  smooth = false;
  stacked = false;
  trailing = false;
  dimensionAxis = false;
  dimensionGraph = false;
  horizontal = false;
  maxValue: any;
  colors = [];
  chartMetrics = [];
  overallData = [];
  startIndex = 0;
  endIndex: number;
  totalLength: number;
  limit: number;
  showNavigation = false;
  initialLoad = true;
  timely: string;
  formatValues = true;
  hideAxis = false;
  mini = false;
  card_type_name: string;
  chartOption: any = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#11131E',
      borderWidth: 0,
      formatter: (items: any) => {
        let title = '';
        if (this.dimensionAxis) {
          title = items[0].name;
        } else {
          if (this.timely == 'monthly') {
            title = format(new Date(items[0].name), "MMM '\''") + format(new Date(items[0].name), "yy");
          } else if (this.timely == 'year') {
            title = format(new Date(items[0].name), "yyyy");
          } else {
            title = format(new Date(items[0].name), "dd MMM");
          }
        }
        let test = '<div class="m-0 d-flex flex-column"><div class="m-0 t-14 w-color"><span class="ml-3 mb-1">';
        test += title + '</span></div><div class="d-flex flex-row align-items-center pt-1">';
        test += '<div class="d-flex flex-column align-items-start pr-3">';
        let metrics = [...this.chartMetrics];
        let colors = [...this.colors];
        for (let i = 0; i < metrics.length; i++) {
          test += '<div class="d-flex flex-row align-items-end"><div>';
          test += '<span class="squircle mr-2" style="background-color: ' + colors[i] + ';">';
          test += '</span></div><div class="sub-text l-color text-uppercase">' + metrics[i].name + '</div></div>';
        }
        test += '</div><div class="d-flex flex-column align-items-end">';
        for (let j = 0; j < metrics.length; j++) {
          let value: any;
          if (this.dimensionAxis) {
            value = this.overallData.find(el => el[this.dimension] == items[0].name);
          } else if (this.dimensionGraph) {
            value = this.overallData.find(el => el[this.timely] == items[0].name && el[this.dimension] == metrics[j].key);
          } else {
            value = this.overallData.find(el => el[this.timely] == items[0].name);
          }
          let key = this.dimensionGraph ? this.cardData.metrics[0].key : metrics[j].key;
          test += '<div class="sub-text w-color text-uppercase">' + (value ? this.formatValue(value[key + (metrics[j]?.suffix ? '__sum' : '')], metrics[j]['isPercentage']) : 0) + ' ' + (metrics[j]['isPercentage'] ? '%' : (this.formatValues ? this.maxValue.symbol : '')) + '</div>';
        }
        test += '</div></div>';
        return test;
      },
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
    xAxis: {
      type: 'category',
      axisTick: false,
      data: [],
      boundaryGap: true,
      axisLabel: {
        fontSize: '10',
        color: '#6C7499',
        interval: 0,
        formatter: (value: string) => {
          if (this.dimensionAxis) {
            return value;
          } else {
            if (this.timely == 'monthly') {
              return format(new Date(value), "MMM '\''") + format(new Date(value), "yy");
            } else if (this.timely == 'year') {
              return format(new Date(value), "yyyy");
            } else {
              return format(new Date(value), "dd MMM");
            }
          }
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
            return value + ' ' + (this.formatValues ? this.maxValue.symbol : '');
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
    series: []
  };
  lineSeries: any;
  barSeries: any;
  dataSubscription: Subscription;
  decimalsFormat: number;
  dimension: string;
  start_date: Date;
  end_date: Date;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService,
    private utilService: UtilsService,
    private preference: PrefrencesService,
    private mixpanelService: MixpanelService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
      this.decimalsFormat = result.filter(el => el['name'] == 'decimals_locale')[0]['value'];
    });
    this.setInitialValues();
  }

  setInitialValues() {
    this.colors = [];
    this.chartMetrics = [];
    this.overallData = [];
    this.colors = [...this.cardData.colors];
    this.smooth = !!this.cardData?.chart_meta?.['smooth'];
    this.stacked = !!this.cardData?.chart_meta?.['stacked'];
    this.trailing = !!this.cardData?.chart_meta?.['trailing'];
    this.dimensionAxis = !!this.cardData?.chart_meta?.['dimensionAxis'];
    this.dimensionGraph = !!this.cardData?.chart_meta?.['dimensionGraph'];
    this.horizontal = !!this.cardData?.chart_meta?.['horizontal'];
    this.formatValues = !this.cardData?.chart_meta?.['unFormatValues'];
    this.hideAxis = !!this.cardData?.chart_meta?.['hideAxis'];
    this.mini = !!this.cardData?.chart_meta?.['mini'];
    this.chartOption.yAxis['show'] = !this.hideAxis && !this.mini;
    this.chartOption.xAxis['show'] = !this.mini;
    this.card_type_name = this.cardData?.card_type_name ? this.cardData.card_type_name : this.cardData?.chart_meta?.card_type_name;
    if (this.mini) {
      delete this.chartOption.tooltip;
    }
    if (this.cardData?.chart_meta?.currencyFormat) {
      this.currencyFormat = this.cardData.chart_meta.currencyFormat;
    }
    this.lineSeries = {
      type: 'line',
      smooth: this.smooth,
      showSymbol: !!this.cardData?.chart_meta?.mini,
      symbol: 'circle',
      symbolSize: this.cardData?.chart_meta?.mini ? 2 : 10
    };
    this.barSeries = {
      type: 'bar',
      barMaxWidth: 40
    };
    if (this.cardData?.chart_meta?.['showLabel']) {
      this.barSeries['label'] = {
        show: true,
        position: [5, '36.5%'],
        color: '#FFF',
        fontWeight: 'bold',
        formatter: (value: any) => {
          return value.value + ' ' + (this.formatValues ? this.maxValue.symbol : '');
        }
      };
    }
    if (!this.cardData?.chart_meta?.mini) {
      if (this.card_type_name == 'A2H') {
        Object.assign(this.chartOption, {
          grid: {
            left: (this.hideAxis ? (this.type == 'Line' ? 40 : 25) : 45),
            top: 15,
            right: (this.type == 'Line' ? 40 : 25),
            bottom: 25
          }
        });
      } else if (this.card_type_name == 'A2V') {
        Object.assign(this.chartOption, {
          grid: {
            left: (this.horizontal ? 125 : (this.hideAxis ? (this.type == 'Line' ? 45 : 30) : 50)),
            top: 25,
            right: (this.type == 'Line' ? 45 : 30),
            bottom: 35
          }
        });
      } else {
        Object.assign(this.chartOption, {
          grid: {
            left: (this.hideAxis ? 40 : 65),
            top: 30,
            right: 40,
            bottom: 45
          }
        });
      }
    } else {
      Object.assign(this.chartOption, {
        grid: {
          left: 0,
          top: 0,
          right: 0,
          bottom: 0
        }
      });
    }
    if (this.chartOption?.tooltip) {
      if (this.type == 'Line') {
        Object.assign(this.chartOption.tooltip, {
          axisPointer: {
            lineStyle: {
              color: '#228CFF',
              type: 'solid'
            }
          }
        });
      } else {
        Object.assign(this.chartOption.tooltip, {
          axisPointer: {
            type: 'shadow',
            shadowStyle: {
              color: '#228CFF',
              opacity: 0.25
            }
          }
        });
      }
    }
    this.chartOption.xAxis.axisLabel['width'] = 115;
    this.chartOption.xAxis.axisLabel['overflow'] = 'break';
    if (this.cardData.chart_meta && this.cardData.chart_meta.limit) {
      this.limit = this.cardData.chart_meta.limit;
    } else {
      if (this.dimensionAxis) {
        this.limit = (this.card_type_name == 'A2V' && !this.horizontal) ? 3 : 5;
      } else {
        this.limit = this.card_type_name == 'A2V' ? 4 : 12;
      }
    }
    this.timely = this.cardData.chart_meta?.time_dimension ? this.cardData.chart_meta?.time_dimension : this.params.report_parameters.time_dimension;
    this.startIndex = 0;
    this.endIndex = this.limit;
    if (this.params?.report_parameters?.date_range?.end_date) {
      this.start_date = new Date(this.params.report_parameters.date_range.start_date);
      this.end_date = new Date(this.params.report_parameters.date_range.end_date);
      this.getData();
    } else if (this.cardData.chart_meta?.end_date) {
      this.start_date = new Date(this.cardData.chart_meta.start_date);
      this.end_date = new Date(this.cardData.chart_meta.end_date);
      this.startIndex = 0;
      this.endIndex = this.limit;
      this.setData(this.externalData);
    }
    this.downloadable.emit(!!this.cardData.chart_meta?.downloadFields);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.expanded && !changes.expanded.firstChange && changes.expanded.previousValue != changes.expanded.currentValue) {
      if (this.expanded) {
        this.limit = this.horizontal ? 9 : 16;
      } else {
        if (this.cardData.chart_meta && this.cardData.chart_meta.limit) {
          this.limit = this.cardData.chart_meta.limit;
        } else {
          if (this.dimensionAxis) {
            this.limit = (this.card_type_name == 'A2V' && !this.horizontal) ? 3 : 5;
          } else {
            this.limit = this.card_type_name == 'A2V' ? 6 : 12;
          }
        }
      }
      this.startIndex = 0;
      this.endIndex = this.limit;
      this.getData();
    }
    if (changes.paramsChanged && !changes.paramsChanged.firstChange && this.params.report_parameters.date_range.end_date) {
      this.timely = this.params.report_parameters.time_dimension;
      this.startIndex = 0;
      this.endIndex = this.limit;
      this.getData();
    }
    if (changes.download && !changes.download.firstChange) {
      this.downloadFile();
    }
    if (changes.cardData && !changes.cardData.firstChange) {
      this.setInitialValues();
    }
  }

  getData() {
    this.resultArrived = false;
    this.resultsArrivedEvent.emit(false);
    this.startTime = new Date().getTime();
    this.overallData = [];
    if (this.params.report_parameters.dimensions.length) {
      this.dimension = this.params.report_parameters.dimensions[0];
    }
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    let api: Observable<any>;
    if (this.cardData.chart_meta?.timeGraph) {
      let apiArray: Array<Observable<any>> = [];
      let params1 = JSON.parse(JSON.stringify(this.params));
      let params2 = JSON.parse(JSON.stringify(this.params));
      if (this.cardData.chart_meta.timeGraph == 'Year') {
        params1['report_parameters']['date_range']['start_date'] = new Date(this.subFilter['compareYear1']).getFullYear() + '-01-01';
        params1['report_parameters']['date_range']['end_date'] = new Date(this.subFilter['compareYear1']).getFullYear() + '-12-31';
        params2['report_parameters']['date_range']['start_date'] = new Date(this.subFilter['compareYear2']).getFullYear() + '-01-01';
        params2['report_parameters']['date_range']['end_date'] = new Date(this.subFilter['compareYear2']).getFullYear() + '-12-31';
      }
      apiArray.push(this.apiService.postBaseURL(this.cardData.dataURL.data.url, params1));
      apiArray.push(this.apiService.postBaseURL(this.cardData.dataURL.data.url, params2));
      api = forkJoin(apiArray);
    } else {
      api = this.apiService.postBaseURL(this.cardData.dataURL.data.url, this.params);
    }
    this.dataSubscription = api.subscribe({ next: result => {
      this.setData(result);
    }, error: error => {
      this.resultsArrived(true);
    }});
  }

  setData(result: any) {
    this.overallData = [];
    if (this.cardData.chart_meta?.timeGraph) {
      let timeDimension = this.cardData.chart_meta.timeGraph.toLowerCase();
      result[0].forEach((row: any) => {
        let newRow = {};
        newRow[this.dimension] = row[this.dimension];
        newRow[this.params['report_parameters'].metrics[0] + '__sum__' + timeDimension + '1'] = row[this.params['report_parameters'].metrics[0] + '__sum'];
        let index = result[1].findIndex(el => el[this.dimension] == row[this.dimension]);
        if (index > -1) {
          newRow[this.params['report_parameters'].metrics[0] + '__sum__' + timeDimension + '2'] = result[1][index][this.params['report_parameters'].metrics[0] + '__sum'];
          result[1].splice(index, 1);
        } else {
          newRow[this.params['report_parameters'].metrics[0] + '__sum__' + timeDimension + '2'] = 0;
        }
        this.overallData.push(newRow);
      });
      result[1].forEach((row: any) => {
        let newRow = {};
        newRow[this.dimension] = row[this.dimension];
        newRow[this.params['report_parameters'].metrics[0] + '__sum__' + timeDimension + '1'] = 0;
        newRow[this.params['report_parameters'].metrics[0] + '__sum__' + timeDimension + '2'] = row[this.params['report_parameters'].metrics[0] + '__sum'];
        this.overallData.push(newRow);
      });
      this.overallData.sort((a, b) => (a[this.dimension] > b[this.dimension]) ? 1 : -1);
    } else {
      this.overallData = [...result];
    }
    this.chartMetrics = [];
    if (this.cardData.chart_meta?.metrics) {
      this.cardData.chart_meta.metrics.forEach((element: any) => {
        this.chartMetrics.push({ 
          key: (element.key ? element.key : (this.params['report_parameters']?.metrics[0] + '__sum__' + element.name.toLowerCase())), 
          name: (this.cardData.chart_meta?.timeGraph ? new Date(this.subFilter['compare' + element.name]).getFullYear() : element.name), 
          chart: element['chart'], 
          isPercentage: element['isPercentage'] 
        });
      });
    } else {
      this.cardData.metrics.forEach((element: any) => {
        this.chartMetrics.push({ key: element.key, name: element.name, chart: element['chart'], suffix: true, isPercentage: element['isPercentage'] });
      });
    }
    if (this.dimensionAxis && !this.cardData?.chart_meta?.hideOthers) {
      let deleteIndex = [];
      this.overallData.forEach((el, index) => {
        if (el[this.dimension] == null) {
          let emptyNull = true;
          this.cardData.metrics.forEach((element: any) => {
            if (el[element.key + '__sum']) {
              emptyNull = false;
            }
          });
          if (!emptyNull) {
            el[this.dimension] = 'Others';
          } else {
            deleteIndex.push(index);
          }
        }
      });
      this.overallData = this.overallData.filter((el, index) => !deleteIndex.includes(index));
    }
    if (this.dimensionGraph) {
      this.chartMetrics = [];
      result.forEach((row: any) => {
        if (row[this.dimension] !== null && this.chartMetrics.findIndex(el => el.key == row[this.dimension]) == -1) {
          this.chartMetrics.push({ key: row[this.dimension], name: row[this.dimension] });
        }
      });
    }
    this.metricsEvent.emit(this.chartMetrics);
    let allArray = [];
    this.overallData.forEach((row: any) => {
      if (this.cardData.chart_meta?.metrics) {
        this.cardData.chart_meta.metrics.forEach((element: any) => {
          allArray.push(row[element.key ? element.key : (this.params['report_parameters']?.metrics[0] + '__sum__' + element.name.toLowerCase())]);
        });
      } else {
        this.cardData.metrics.forEach((element: any) => {
          allArray.push(row[element.key + '__sum']);
        });
      }
    });
    this.maxValue = Math.max.apply(null, allArray);
    this.maxValue = NumberFormat.nFormatter(this.maxValue, this.decimalsFormat, this.currencyFormat);
    if (this.dimensionAxis) {
      this.totalLength = this.overallData.length;
    } else {
      if (this.timely == 'monthly') {
        this.totalLength = differenceInMonths(this.end_date, this.start_date) + 1;
      } else if (this.timely == 'year') {
        this.totalLength = differenceInYears(this.end_date, this.start_date) + 1;
      } else {
        this.totalLength = differenceInDays(this.end_date, this.start_date) + 1;
      }
    }
    this.showNavigation = this.totalLength > this.limit;
    if (this.timely == 'monthly' && this.showNavigation) {
      let current = false;
      for (let i = 0; i < this.totalLength; i += this.limit) {
        for (let j = i; j < ((i + this.limit) > this.totalLength ? this.totalLength : (i + this.limit)); j++) {
          let time = this.start_date;
          time = addMonths(time, j);

          if (isSameMonth(time, new Date())) {
            this.startIndex = i;
            current = true;
            break;
          }
        }
        if (current) {
          break;
        }
      }
    }
    this.setChartData();
    if (this.chartOption[this.horizontal ? 'yAxis' : 'xAxis'].data.length > 0 && this.chartOption.series.length > 0) {
      this.resultsArrived(false);
    } else {
      this.resultsArrived(true);
    }
  }

  setChartData() {
    if (!this.initialLoad) {
      if (this.horizontal) {
        let xAxis = Object.assign({}, this.chartOption.xAxis);
        let yAxis = Object.assign({}, this.chartOption.yAxis);
        delete this.chartOption.xAxis;
        delete this.chartOption.yAxis;
        this.chartOption.xAxis = Object.assign({}, yAxis);
        this.chartOption.yAxis = Object.assign({}, xAxis);
      }
    } else {
      this.initialLoad = false;
    }
    this.chartOption.xAxis.data = [];
    this.chartOption.series = [];
    this.endIndex = this.totalLength > (this.startIndex + this.limit) ? (this.startIndex + this.limit) : this.totalLength;
    if (this.dimensionAxis) {
      for (let i = this.startIndex; i < this.endIndex; i++) {
        if (this.overallData[i][this.params.report_parameters.dimensions[0]]) {
          this.chartOption.xAxis.data.push(this.overallData[i][this.params.report_parameters.dimensions[0]]);
        }
      }
    } else {
      for (let i = this.startIndex; i < this.endIndex; i++) {
        let time = this.start_date;
        time = this.timely == 'monthly' ? addMonths(time, i) : (this.timely == 'year' ? addYears(time, i) : addDays(time, i));
        this.chartOption.xAxis.data.push(Utility.toISOLocal(time).split('T')[0]);
      }
    }
    this.chartMetrics.forEach((element: any, index: number) => {
      let series = Object.assign({}, ((this.type === 'Line' || element.chart === 'Line') ? this.lineSeries : this.barSeries));
      Object.assign(series, {
        name: element.name,
        data: []
      });
      if (series.type == 'line') {
        if (this.cardData?.chart_meta?.mini) {
          Object.assign(series, {
            itemStyle: {
              color: this.colors[index]
            },
            lineStyle: {
              color: this.colors[index],
              width: 1
            }
          });
        } else {
          Object.assign(series, {
            itemStyle: {
              color: this.colors[index],
              borderColor: 'white',
              borderWidth: 4
            },
            lineStyle: {
              color: this.colors[index],
              width: 4
            }
          });
        }
      } else {
        Object.assign(series, {
          itemStyle: {
            color: this.colors[index],
            borderRadius: 0
          },
          lineStyle: {
            color: this.colors[index]
          }
        });
        if (this.stacked || this.trailing) {
          Object.assign(series, {
            stack: 'stack',
            markPoint: {
              data: []
            }
          });
        }
        if (this.stacked || this.trailing || this.chartMetrics.length == 1) {
          Object.assign(series, {
            barWidth: 40
          });
        }
        if (element['stack']) {
          Object.assign(series, {
            stack: element['stack']
          });
        }
      }
      if (this.type == 'Bar' && this.trailing && index > 0) {
        if (index == 1) {
          Object.assign(series.itemStyle, {
            color: this.colors[0],
            opacity: 0.35
          });
          for (let i = 0; i < this.chartOption.xAxis.data.length; i++) {
            let value: any;
            if (this.dimensionAxis) {
              value = this.overallData.find((el: any) => el[this.dimension] == this.chartOption.xAxis.data[i]);
            } else if (this.dimensionGraph) {
              value = this.overallData.find((el: any) => el[this.timely] == this.chartOption.xAxis.data[i] && el[this.dimension] == element.key);
            } else {
              value = this.overallData.find((el: any) => el[this.timely] == this.chartOption.xAxis.data[i]);
            }
            let allValues = [];
            for (let j = 0; j < this.cardData.metrics.length; j++) {
              let key = this.dimensionGraph ? this.cardData.metrics[0].key : this.cardData.metrics[j].key;
              allValues.push((value ? this.formatValue(value[key + '__sum']) : 0));

              if (j > 0) {
                let triangleMarkPoint = {
                  xAxis: i,
                  yAxis: (value ? this.formatValue(value[key + '__sum']) : 0),
                  symbol: 'triangle',
                  symbolSize: [10, 5],
                  symbolRotate: 270,
                  symbolOffset: [-22.5, 0],
                  itemStyle: {
                    color: this.colors[j]
                  }
                };
                let lineMarkPoint = {
                  xAxis: i,
                  yAxis: (value ? this.formatValue(value[key + '__sum']) : 0),
                  symbol: 'rect',
                  symbolSize: [40, 3],
                  itemStyle: {
                    color: this.colors[j]
                  }
                };
                series.markPoint.data.push(triangleMarkPoint);
                series.markPoint.data.push(lineMarkPoint);
              }
            }
            let trailValue: number;
            if (this.dimensionGraph) {
              let dimensionTrailValue = this.overallData.find((el: any) => el[this.timely] == this.chartOption.xAxis.data[i] && el[this.dimension] == this.chartMetrics[0].key);
              trailValue = Math.max(...allValues) - (value ? this.formatValue(dimensionTrailValue[this.cardData.metrics[0].key + '__sum']) : 0);
            } else {
              trailValue = Math.max(...allValues) - (value ? this.formatValue(value[this.cardData.metrics[0].key + '__sum']) : 0);
            }
            series.data.push(trailValue);
          }
          this.chartOption.series.push(series);
        }
      } else {
        Object.assign(series.itemStyle, {
          color: this.colors[index]
        });
        Object.assign(series.lineStyle, {
          color: this.colors[index]
        });
        for (let i = 0; i < this.chartOption.xAxis.data.length; i++) {
          let value: any;
          if (this.dimensionAxis) {
            value = this.overallData.find((el: any) => el[this.dimension] == this.chartOption.xAxis.data[i]);
          } else if (this.dimensionGraph) {
            value = this.overallData.find((el: any) => el[this.timely] == this.chartOption.xAxis.data[i] && el[this.dimension] == element.key);
          } else {
            value = this.overallData.find((el: any) => el[this.timely] == this.chartOption.xAxis.data[i]);
          }
          let pushValue = 0;
          if (value) {
            let key = this.dimensionGraph ? this.cardData.metrics[0].key : element.key;
            pushValue = this.formatValue(value[key + (element?.suffix ? '__sum' : '')]);
          }
          series.data.push(pushValue);
        }
        this.chartOption.series.push(series);
      }
    });
    let stacks = [];
    this.chartOption.series.forEach((series: any) => {
      if (series.type == 'bar' && series.stack) {
        stacks.push(series.stack);
      }
    });
    let borderRadius = this.trailing ? 7 : 3;
    if (stacks.length == 0) {
      this.chartOption.series.forEach((series: any) => {
        if (series.type == 'bar') {
          series.itemStyle.borderRadius = this.horizontal ? [0, borderRadius, borderRadius, 0] : [borderRadius, borderRadius, 0, 0];
        }
      });
    } else {
      stacks.forEach(stack => {
        let filteredStack = this.chartOption.series.filter((series: any) => (series.stack == stack && series.type == 'bar'));
        filteredStack[filteredStack.length - 1].itemStyle.borderRadius = this.horizontal ? [0, borderRadius, borderRadius, 0] : [borderRadius, borderRadius, 0, 0];
      });
    }
    if (this.horizontal) {
      if (this.dimensionAxis) {
        this.chartOption.xAxis.data.reverse();
        this.chartOption.series.forEach((series: any) => {
          series.data.reverse();
        });
      }
      let xAxis = Object.assign({}, this.chartOption.xAxis);
      let yAxis = Object.assign({}, this.chartOption.yAxis);
      delete this.chartOption.xAxis;
      delete this.chartOption.yAxis;
      this.chartOption.xAxis = Object.assign({}, yAxis);
      this.chartOption.yAxis = Object.assign({}, xAxis);
    }
    setTimeout(() => {
      this.resultArrived = true;
      this.resultsArrivedEvent.emit(true);
    }, 250);
  }

  resultsArrived(empty: boolean) {
    this.resultEmpty = empty;
    this.emptyEvent.emit(empty);
    this.loadedEvent.emit(true);
    this.endTime = new Date().getTime();
    this.mixpanelWidgetEvent();
    this.cdr.detectChanges();
  }

  formatValue(value: number, isPercentage = false) {
    return Number(isPercentage ? value.toFixed(2) : (this.formatValues ? NumberFormat.nFormatter(value, this.decimalsFormat, this.currencyFormat, this.maxValue.si) : value.toFixed(this.decimalsFormat)));
  }

  navigate(direction: string) {
    this.resultArrived = false;
    this.resultsArrivedEvent.emit(false);
    if (direction == 'Next') {
      this.startIndex = this.startIndex + this.limit;
    } else if (direction == 'Previous') {
      this.startIndex = this.startIndex - this.limit;
      this.startIndex = this.startIndex < 0 ? 0 : this.startIndex;
    }
    this.setChartData();
  }

  downloadFile() {
    this.utilService.setToast('', 'success', { html: '<div class="spinner-border text-primary" role="status"><span class="sr-only">Loading...</span></div><span class="ml-2 d-color sbh-14">The data is being downloaded &nbsp;&nbsp;</span><span class="t-14 l-color">' + this.cardData.title + '</span>' });
    let time_dimension = this.timely ? (this.timely.substring(0, 1) + this.timely.substring(1).replace('ly', '')) : '';
    let response = [
      this.cardData.chart_meta.downloadFields.map((field: any) => field.name == 'time_dimension' ? time_dimension : field.name),
      ...this.overallData.map((row: any) => {
        let output = [];
        this.cardData.chart_meta.downloadFields.forEach((field: any) => output.push(this.formatDownloadData(row[field.key == 'time_dimension' ? this.timely : field.key], field?.type)));
        return output;
      })
    ].map(e => e.join(",")).join("\n");
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += response;
    let encodedUri = encodeURI(csvContent);
    let link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', this.cardData.title + '.csv');
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    this.utilService.clearToast();
    this.utilService.setToast(this.cardData.title + ' downloaded successfully', 'success');
  }

  formatDownloadData(value: any, type: string) {
    if (!type) {
      return value;
    }
    if (type == 'percentage') {
      return Number(value.toFixed(2)) + ' %'
    } else if (type == 'time_dimension') {
      if (this.timely == 'monthly') {
        return format(new Date(value), "MMM '\''") + format(new Date(value), "yy");
      } else if (this.timely == 'year') {
        return format(new Date(value), "yyyy");
      } else {
        return format(new Date(value), "dd MMM");
      }
    }
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title, false, this.startTime, this.endTime, this.filtersMixpanel);
  }

  ngOnDestroy(): void {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
}
