import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { Utility } from 'src/app/_helper/utils';
import { toDate, addMonths, addYears, startOfYear, endOfYear, addDays, differenceInMonths, format } from 'date-fns';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';

@Component({
  selector: 'app-line-bar-chart',
  templateUrl: './line-bar-chart.component.html'
})
export class LineBarChartComponent implements OnInit {
  @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Output() metricsEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() type: string;
  resultArrived = false;
  resultEmpty = false;
  currencyFormat: string;
  metric: string;
  params = {
    'report_parameters': {
      'date_range': {
        'start_date': '',
        'end_date': ''
      },
      'dimensions': [],
      'metrics': []
    }
  };
  maxValue: any;
  colors = [];
  chartMetrics = [];
  overallData = [];
  chartOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#11131e',
      borderWidth: 0,
      formatter: (items: any) => {
        let title = '';
        if (this.cardData.chart_meta['dimensionAxis']) {
          title = items[0].name;
        } else {
          title = format(new Date(items[0].name), "MMM '\''") + format(new Date(items[0].name), "yy");
        }
        let test = '<div class="m-0 d-flex flex-column"><div class="m-0 t-14 w-color"><span class="ml-3 mb-1">';
        test += title + '</span></div><div class="d-flex flex-row align-items-center pt-1">';
        test += '<div class="d-flex flex-column align-items-start pr-3">';
        let metrics = [...this.chartMetrics];
        let colors = [...this.colors];
        if (this.type == 'Bar' && (this.cardData.chart_meta['stacked'] || this.cardData.chart_meta['trailing'])) {
          metrics = metrics.reverse();
          colors = colors.reverse();
        }
        for (let i = 0; i < metrics.length; i++) {
          test += '<div class="d-flex flex-row align-items-end"><div>';
          test += '<span class="squircle mr-2" style="background-color: ' + colors[i] + ';">';
          test += '</span></div><div class="sub-text l-color text-uppercase">' + metrics[i].name + '</div></div>';
        }
        test += '</div><div class="d-flex flex-column align-items-end">';
        for (let j = 0; j < metrics.length; j++) {
          let value: any;
          if (this.cardData.chart_meta['dimensionAxis']) {
            value = this.overallData.find(el => el[this.cardData.dimension] == items[0].name);
          } else if (this.cardData.chart_meta['dimensionGraph']) {
            value = this.overallData.find(el => el['monthly'] == Utility.toISOLocal(new Date(items[0].name)).split('T')[0] && el[this.cardData.dimension] == metrics[j].key);
          } else {
            value = this.overallData.find(el => el['monthly'] == Utility.toISOLocal(new Date(items[0].name)).split('T')[0]);
          }
          let key = this.cardData.chart_meta['dimensionGraph'] ? this.cardData.metrics[0].key : metrics[j].key;
          test += '<div class="sub-text w-color text-uppercase">' + (value ? this.formatValue(value[key + '__sum']) : 0) + ' ' + this.maxValue.symbol + '</div>';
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
      axisLabel: {
        fontSize: '10',
        color: '#6c7499',
        interval: 0,
        formatter: (value: string) => {
          if (this.cardData.chart_meta['dimensionAxis']) {
            return value;
          } else {
            return format(new Date(value), "MMM '\''") + format(new Date(value), "yy");
          }
        }
      },
      axisLine: {
        lineStyle: {
          color: '#6c7499',
          width: 2
        }
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#6c7499',
          type: [2, 10],
          opacity: 0.2
        }
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        fontSize: '10',
        color: '#6c7499',
        formatter: (value: string, index: number) => {
          if (index == 0) {
            return '';
          } else {
            return value + ' ' + this.maxValue.symbol;
          }
        }
      },
      splitLine: {
        lineStyle: {
          color: '#6c7499',
          type: [3, 11],
          opacity: 0.7
        }
      }
    },
    series: []
  };
  lineSeries: any;
  barSeries: any;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService,
    private preference: PrefrencesService,
    private mixpanelService: MixpanelService) { }

  ngOnInit(): void {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
    this.colors = [...this.cardData.colors];
    this.lineSeries = {
      type: 'line',
      smooth: !!this.cardData.chart_meta['smooth'],
      showSymbol: false,
      symbol: 'circle',
      symbolSize: 10
    };
    this.barSeries = {
      type: 'bar'
    };
    if (this.cardData.card_type_name == 'A2H') {
      Object.assign(this.chartOption, {
        grid: {
          left: 45,
          top: 15,
          right: 25,
          bottom: 25
        }
      });
    } else if (this.cardData.card_type_name == 'A2V') {
      Object.assign(this.chartOption, {
        grid: {
          left: 55,
          top: 25,
          right: 35,
          bottom: 35
        }
      });
    } else {
      Object.assign(this.chartOption, {
        grid: {
          left: 65,
          top: 30,
          right: 40,
          bottom: 45
        }
      });
    }
    if (this.type == 'Line') {
      Object.assign(this.chartOption.tooltip, {
        axisPointer: {
          lineStyle: {
            color: '#228cff',
            type: 'solid'
          }
        }
      });
      Object.assign(this.chartOption.xAxis, {
        boundaryGap: false
      });
    } else {
      Object.assign(this.chartOption.tooltip, {
        axisPointer: {
          type: 'shadow',
          shadowStyle: {
            color: '#228cff',
            opacity: 0.25
          }
        }
      });
    }
    let metrics = [];
    this.cardData.metrics.forEach((element: any) => {
      metrics.push(element.key);
      this.chartMetrics.push({ key: element.key, name: element.name, chart: element['chart'] });
    });
    let dimensions = [];
    if (this.cardData.dimension) {
      dimensions.push(this.cardData.dimension);
    }
    if (!this.cardData.chart_meta['dimensionAxis']) {
      Object.assign(this.params.report_parameters, {
        'time_dimension': 'monthly',
        'order_by': [
          {
            'field_name': 'month'
          }
        ]
      });
    }
    this.params.report_parameters.metrics = [...metrics];
    this.params.report_parameters.dimensions = [...dimensions];
    this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfYear(addYears(new Date(), -2)))).split('T')[0];
    this.params.report_parameters.date_range.end_date = Utility.toISOLocal(toDate(endOfYear(addYears(new Date(), -2)))).split('T')[0];
    this.getData();
  }

  getData() {
    this.startTime = new Date().getTime();
    this.resultArrived = false;
    this.resultsArrivedEvent.emit(false);
    this.chartOption.series = [];
    this.overallData = [];
    this.apiService.postBaseURL(this.cardData.dataURL.data.url, this.params).subscribe(result => {
      this.overallData = [...result];
      if (this.cardData.chart_meta['dimensionGraph']) {
        this.chartMetrics = [];
        result.forEach((row: any) => {
          if (row[this.cardData.dimension] !== null && this.chartMetrics.findIndex(el => el.key == row[this.cardData.dimension]) == -1) {
            this.chartMetrics.push({ key: row[this.cardData.dimension], name: row[this.cardData.dimension] });
          }
        });
      }
      this.metricsEvent.emit(this.chartMetrics);
      let allArray = [];
      result.forEach((row: any) => {
        this.cardData.metrics.forEach((element: any) => {
          allArray.push(row[element.key + '__sum']);
        });
      });
      this.maxValue = Math.max.apply(null, allArray);
      this.maxValue = NumberFormat.nFormatter(this.maxValue, 2, this.currencyFormat);
      if (this.cardData.chart_meta['dimensionAxis']) {
        for (let i = 0; i < result.length; i++) {
          if (result[i][this.params.report_parameters.dimensions[0]]) {
            this.chartOption.xAxis.data.push(result[i][this.params.report_parameters.dimensions[0]]);
          }
        }
      } else {
        for (let i = 0; i < differenceInMonths(addDays(endOfYear(addYears(new Date(), -2)), 1), startOfYear(addYears(new Date(), -2))); i++) {
          this.chartOption.xAxis.data.push(addMonths(startOfYear(addYears(new Date(), -2)), i));
        }
      }
      this.chartMetrics.forEach((element: any, index: number) => {
        let series = Object.assign({}, ((this.type === 'Line' || element.chart === 'Line') ? this.lineSeries : this.barSeries));
        Object.assign(series, {
          name: element.name,
          data: []
        });
        if (series.type == 'line') {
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
        } else {
          Object.assign(series, {
            itemStyle: {
              color: this.colors[index]
            },
            lineStyle: {
              color: this.colors[index]
            }
          });
          if (this.cardData.chart_meta['stacked'] || this.cardData.chart_meta['trailing']) {
            Object.assign(series, {
              stack: 'stack',
              markPoint: {
                data: []
              }
            });
          }
          if (element['stack']) {
            Object.assign(series, {
              stack: element['stack']
            });
          }
        }
        if (this.cardData.chart_meta['trailing'] && index > 0) {
          if (index == 1) {
            Object.assign(series.itemStyle, {
              color: this.colors[0],
              opacity: 0.35
            });
            for (let i = 0; i < this.chartOption.xAxis.data.length; i++) {
              let value: any;
              if (this.cardData.chart_meta['dimensionAxis']) {
                value = result.find((el: any) => el[this.cardData.dimension] == this.chartOption.xAxis.data[i]);
              } else if (this.cardData.chart_meta['dimensionGraph']) {
                value = result.find((el: any) => el['monthly'] == Utility.toISOLocal(addMonths(startOfYear(addYears(new Date(), -2)), i)).split('T')[0] && el[this.cardData.dimension] == element.key);
              } else {
                value = result.find((el: any) => el['monthly'] == Utility.toISOLocal(addMonths(startOfYear(addYears(new Date(), -2)), i)).split('T')[0]);
              }
              let allValues = [];
              for (let j = 0; j < this.cardData.metrics.length; j++) {
                let key = this.cardData.chart_meta['dimensionGraph'] ? this.cardData.metrics[0].key : this.cardData.metrics[j].key;
                allValues.push(this.formatValue(value[key + '__sum']));
  
                if (j > 0) {
                  let triangleMarkPoint = {
                    xAxis: i,
                    yAxis: this.formatValue(value[key + '__sum']),
                    symbol: 'triangle',
                    symbolSize: [10, 5],
                    symbolRotate: 270,
                    symbolOffset: [-25, 0],
                    itemStyle: {
                      color: this.colors[j]
                    }
                  };
                  let lineMarkPoint = {
                    xAxis: i,
                    yAxis: this.formatValue(value[key + '__sum']),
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
              if (this.cardData.chart_meta['dimensionGraph']) {
                let dimensionTrailValue = result.find((el: any) => el['monthly'] == Utility.toISOLocal(addMonths(startOfYear(addYears(new Date(), -2)), i)).split('T')[0] && el[this.cardData.dimension] == this.chartMetrics[0].key);
                trailValue = Math.max(...allValues) - this.formatValue(dimensionTrailValue[this.cardData.metrics[0].key + '__sum']);
              } else {
                trailValue = Math.max(...allValues) - this.formatValue(value[this.cardData.metrics[0].key + '__sum']);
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
            if (this.cardData.chart_meta['dimensionAxis']) {
              value = result.find((el: any) => el[this.cardData.dimension] == this.chartOption.xAxis.data[i]);
            } else if (this.cardData.chart_meta['dimensionGraph']) {
              value = result.find((el: any) => el['monthly'] == Utility.toISOLocal(addMonths(startOfYear(addYears(new Date(), -2)), i)).split('T')[0] && el[this.cardData.dimension] == element.key);
            } else {
              value = result.find((el: any) => el['monthly'] == Utility.toISOLocal(addMonths(startOfYear(addYears(new Date(), -2)), i)).split('T')[0]);
            }
            if (value) {
              let key = this.cardData.chart_meta['dimensionGraph'] ? this.cardData.metrics[0].key : element.key;
              series.data.push(this.formatValue(value[key + '__sum']));
            } else {
              series.data.push(0);
            }
          }
          this.chartOption.series.push(series);
        }
      });
      this.resultsArrived(false);
    }, error => {
      this.resultsArrived(true);
    });
  }

  resultsArrived(empty: boolean) {
    this.resultEmpty = empty;
    this.emptyEvent.emit(empty);
    this.resultArrived = true;
    this.resultsArrivedEvent.emit(true);
    this.loadedEvent.emit(true);
    this.endTime = new Date().getTime();
    this.mixpanelWidgetEvent();
  }

  formatValue(value: number) {
    return Number(NumberFormat.nFormatter(value, 2, this.currencyFormat, this.maxValue.si));
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title, false, this.startTime, this.endTime);
  }
}
