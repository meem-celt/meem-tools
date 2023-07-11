import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { addDays, format, isSameDay, isSameMonth, isSameYear } from 'date-fns/esm';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { MetricService } from 'src/app/_services/metric.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'dashboard-line-bar-chart',
  templateUrl: './line-bar-chart.component.html',
  styleUrls: ['./line-bar-chart.component.scss']
})
export class LineBarChartComponent implements OnChanges {
  @Output() metricsEvent = new EventEmitter<any>();
  @Input() config: any;
  @Input() type: string;
  @Input() expanded: boolean;
  @Input() data = [];
  @Input() globalFilter: any;
  @Input() subFilter: any;
  @Input() download: number;
  @Input() mini = false;
  timeDimension: string;
  currencyFormat: string;
  decimalsFormat: number;
  numberFormat: string;
  firstLoad = true;
  smooth = false;
  stacked = false;
  trailing = false;
  horizontal = false;
  dimensionGraph: boolean | string = false;
  maxValue: any;
  chartMetrics = [];
  chartDimensions = [];
  startIndex = 0;
  endIndex: number;
  totalLength: number;
  limit: number;
  showNavigation = false;
  formatValues = true;
  hideAxis = false;
  dimensions: any;
  lineSeries: any;
  barSeries: any;
  chartInstance: any;
  sizeClass: string;
  sortedData = [];
  chartOption: any = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#11131E',
      borderWidth: 0,
      formatter: (items: any) => {
        let title = '';
        if (this.dimensions && !this.dimensionGraph) {
          title = items[0].name;
        } else {
          if (this.timeDimension == 'monthly') {
            title = format(new Date(items[0].name), "MMM '\''") + format(new Date(items[0].name), "yy");
          } else if (this.timeDimension == 'year') {
            title = format(new Date(items[0].name), "yyyy");
          } else {
            title = format(new Date(items[0].name), "dd MMM");
          }
        }
        let tooltip = '<div class="m-0 d-flex flex-column"><div class="m-0 t-14 w-color"><span class="ms-3 mb-1">';
        tooltip += title + '</span></div><div class="d-flex flex-row align-items-stretch pt-1">';
        tooltip += '<div class="d-flex flex-column align-items-start pe-3 justify-content-around">';
        let metrics = [...(this.dimensionGraph ? this.chartDimensions.filter(dimension => {
          return typeof this.dimensionGraph != 'string' || this.subFilter?.[this.dimensionGraph].map((value: any) => value.name).includes(dimension.key);
        }) : this.chartMetrics)];
        for (let i = 0; i < metrics.length; i++) {
          tooltip += '<div class="d-flex flex-row align-items-end"><div>';
          tooltip += '<span class="circtangle me-2" style="background-color: ' + metrics[i].color + ';">';
          tooltip += '</span></div><div class="sub-text l-color text-uppercase">' + (metrics[i]?.name ?? metrics[i]?.key) + '</div></div>';
        }
        tooltip += '</div><div class="d-flex flex-column align-items-end justify-content-around">';
        for (let j = 0; j < metrics.length; j++) {
          let value: any;
          if (this.dimensions && !this.dimensionGraph) {
            value = this.data.find(el => el[this.dimensions['key']] == items[0].name);
          } else if (this.dimensionGraph) {
            value = this.data.find(el => el[this.timeDimension] == items[0].name && el[this.dimensions['key']] == metrics[j]['key']);
          } else {
            value = this.data.find(el => el[this.timeDimension] == items[0].name);
          }
          let tooltipValue = value?.[this.dimensionGraph ? this.chartMetrics[0]['key'] : metrics[j]['key']] ?? 0;
          tooltipValue = Number(tooltipValue.toFixed(this.decimalsFormat));
          tooltipValue = this.utils.getcommaSeparatedNumber(tooltipValue, this.numberFormat);
          tooltipValue = this.utils.appendDecimals(tooltipValue, this.decimalsFormat);
          tooltip += '<div class="sub-text w-color text-uppercase">' + tooltipValue + (metrics[j]['isPercentage'] ? ' %' : '') + '</div>';
        }
        tooltip += '</div></div>';
        return tooltip;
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
          if (this.dimensions && !this.dimensionGraph) {
            return value;
          } else {
            if (this.timeDimension == 'monthly') {
              return format(new Date(value), "MMM '\''") + format(new Date(value), "yy");
            } else if (this.timeDimension == 'year') {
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

  constructor(private preference: PrefrencesService, private dataShare: DataShareService, 
    private metricService: MetricService, private utils: UtilsService) {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
      this.decimalsFormat = result.filter(el => el['name'] == 'decimals_locale')[0]['value'];
      this.numberFormat = result.filter(el => el['name'] == 'number_locale')[0]['value'];
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.expanded && !changes.expanded.firstChange && changes.expanded.previousValue != changes.expanded.currentValue) {
      this.setLimit();
      this.getData();
    }
    if (changes.data?.currentValue && (!changes.config || changes.config.firstChange)) {
      if (changes.data.firstChange) {
        this.setInitialValues();
      }
      this.getData();
    }
    if (changes.config && !changes.config.firstChange) {
      this.setInitialValues();
      this.getData();
    }
  }

  setInitialValues() {
    this.chartMetrics = [];
    this.smooth = !!this.config?.['smooth'];
    this.stacked = !!this.config?.['stacked'];
    this.trailing = !!this.config?.['trailing'];
    this.horizontal = !!this.config?.['horizontal'];
    this.dimensionGraph = this.config?.['dimensionGraph'];
    this.formatValues = !this.config?.['unFormatValues'];
    this.hideAxis = !!this.config?.['hideAxis'];
    this.chartOption.yAxis['show'] = !this.hideAxis && !this.mini;
    this.chartOption.xAxis['show'] = !this.mini;
    if (this.mini) {
      delete this.chartOption.tooltip;
    }
    this.sizeClass = 'w' + this.config.width + 'h' + this.config.height;
    this.lineSeries = {
      type: 'line',
      smooth: this.smooth,
      showSymbol: this.mini,
      symbol: 'circle',
      symbolSize: this.mini ? 2.5 : 10
    };
    this.barSeries = {
      type: 'bar',
      barMaxWidth: 30
    };
    if (this.config?.['showLabel']) {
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
    if (this.mini) {
      Object.assign(this.chartOption, {
        grid: {
          left: 0,
          top: 0,
          right: 0,
          bottom: 0
        }
      });
    } else {
      if (this.config.height == 1 && this.config.width == 2) {
        Object.assign(this.chartOption, {
          grid: {
            left: (this.hideAxis ? (this.type == 'Line' ? 40 : 25) : 45),
            top: 15,
            right: (this.type == 'Line' ? 40 : 25),
            bottom: 25
          }
        });
      } else if (this.config.height == 2 && this.config.width == 1) {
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
    this.timeDimension = this.subFilter?.timeDimension?.value;
    this.chartOption.xAxis.axisLabel['width'] = 115;
    this.chartOption.xAxis.axisLabel['overflow'] = 'break';
    if (this.config?.metrics && Object.keys(this.config.metrics).length) {
      let colors = [];
      Object.entries(this.config.metrics).forEach(([key, value], index: number) => {
        let color = value['color'] ?? this.config?.colors?.[index] ?? this.dataShare.getRandomColor(colors);
        colors.push(color);
        this.chartMetrics.push({ 
          key: key,
          name: value['name'],
          chart: value['chart'] ?? this.type,
          prefix: value['prefix'],
          order: value['order'] ?? 1,
          isPercentage: value['isPercentage'],
          color: color
        });
      });
      if (!this.dimensionGraph) {
        this.chartMetrics = this.chartMetrics.sort((a, b) => a['order'] - b['order']);
        this.metricsEvent.emit(this.chartMetrics);
      }
    }
    if (this.config?.dimensions && Object.keys(this.config.dimensions).length) {
      let key = Object.keys(this.config.dimensions)[0];
      this.dimensions = { key };
    }
  }

  getData() {
    if (this.firstLoad || this.config?.refreshChart) {
      if (!(this.config?.metrics && Object.keys(this.config.metrics).length)) {
        let colors = [];
        if (!this.data?.length) {
          return;
        }
        Object.entries(this.data[0]).forEach(([key, value], index: number) => {
          if (typeof value == 'number') {
            let color = this.config?.colors?.[this.chartMetrics?.length] ?? this.dataShare.getRandomColor(colors);
            colors.push(color);
            this.chartMetrics.push({ 
              key: key,
              name: key,
              color: color
            });
          } else if (!['monthly', 'year', 'day'].includes(key)) {
            this.dimensions = { key: key };
          }
        });
        if (!this.dimensionGraph) {
          if (this.trailing && this.config?.trailBar) {
            this.chartMetrics.sort((x, y) => { return x.key == this.config.trailBar ? -1 : y.key == this.config.trailBar ? 1 : 0; });
          }
          this.metricsEvent.emit(this.chartMetrics);
        }
      }
      if (!this.timeDimension) {
        if (Object.keys(this.data[0]).includes('monthly')) {
          this.timeDimension = 'monthly';
        } else if (Object.keys(this.data[0]).includes('year')) {
          this.timeDimension = 'year';
        } else {
          this.timeDimension = 'day';
        }
      }
      if (this.dimensions && !this.dimensionGraph) {
        this.sortedData = [...new Set(this.data.map(row => row[this.dimensions['key']]))];
      } else {
        this.sortedData = [...new Set(this.data.map(row => row[this.timeDimension]))].sort((a, b) => new Date(a) > new Date(b) ? 1 : -1);
      }
      this.totalLength = this.sortedData.length;
      this.setLimit();
      this.showNavigation = this.totalLength > this.limit;
      if (this.showNavigation && !(this.dimensions && !this.dimensionGraph)) {
        let yesterday = addDays(new Date(), -1);
        let index = this.sortedData.findIndex(date => {
          if (this.timeDimension == 'year') {
            return isSameYear(new Date(date), yesterday)
          } else if (this.timeDimension == 'monthly') {
            return isSameMonth(new Date(date), yesterday)
          } else {
            return isSameDay(new Date(date), yesterday)
          }
        });
        if (index != -1) {
          this.startIndex = index - this.limit + 1;
          this.startIndex = this.startIndex < 0 ? 0 : this.startIndex;
        }
      }
      this.firstLoad = false;
    }
    if (this.dimensionGraph) {
      let dimensionGraphData = [];
      if (typeof this.dimensionGraph == 'string') {
        dimensionGraphData = this.subFilter?.[this.dimensionGraph]?.map((row: any) => row.name) ?? [];
      } else {
        dimensionGraphData = [...new Set(this.data.map(row => row[this.dimensions['key']]))];
      }
      let colors = [];
      this.chartDimensions = dimensionGraphData.map((value: any, index: number) => {
        let color = this.config?.colors?.[index] ?? this.dataShare.getRandomColor(colors);
        colors.push(color);
        return {
          key: value,
          name: value,
          order: 1,
          chart: this.type,
          color
        };
      });
      this.metricsEvent.emit(this.chartDimensions);
    }
    let allArray = [];
    this.data.forEach((row: any) => {
      this.chartMetrics.forEach((element: any) => {
        allArray.push(row[element.key] ?? 0);
      });
    });
    this.maxValue = Math.max.apply(null, allArray);
    this.maxValue = NumberFormat.nFormatter(this.maxValue, this.decimalsFormat, this.currencyFormat);
    this.setChartData(true);
  }

  setChartData(initialLoad?: boolean) {
    if (!initialLoad && this.horizontal) {
      this.invertAxis();
    }
    this.chartOption.xAxis.data = [];
    this.chartOption.series = [];
    this.endIndex = this.totalLength > (this.startIndex + this.limit) ? (this.startIndex + this.limit) : this.totalLength;
    if (this.showNavigation && this.endIndex - this.startIndex != this.limit) {
      this.startIndex = this.endIndex - this.limit + 1;
    }
    if (this.dimensions && !this.dimensionGraph) {
      for (let i = this.startIndex; i < this.endIndex; i++) {
        this.chartOption.xAxis.data.push(this.sortedData[i]);
      }
    } else {
      for (let i = this.startIndex; i < this.endIndex; i++) {
        let time = new Date(this.sortedData[i]);
        this.chartOption.xAxis.data.push(Utility.toISOLocal(time).split('T')[0]);
      }
    }
    let arrayToLoop = this.dimensionGraph ? this.chartDimensions : this.chartMetrics;
    arrayToLoop.forEach((element: any, index: number) => {
      let series = Object.assign({}, ((this.type === 'Line' || element.chart === 'Line') ? this.lineSeries : this.barSeries));
      Object.assign(series, {
        name: element.name,
        data: []
      });
      if (series.type == 'line') {
        if (this.mini) {
          Object.assign(series, {
            itemStyle: {
              color: element['color']
            },
            lineStyle: {
              color: element['color'],
              width: 0.5
            }
          });
        } else {
          Object.assign(series, {
            itemStyle: {
              color: element['color'],
              borderColor: 'white',
              borderWidth: 4
            },
            lineStyle: {
              color: element['color'],
              width: 4
            }
          });
        }
      } else {
        Object.assign(series, {
          itemStyle: {
            color: element['color'],
            borderRadius: 0
          },
          lineStyle: {
            color: element['color']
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
        if (this.stacked || this.trailing || arrayToLoop.length == 1) {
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
            color: '#FFFFFF',
            opacity: 0.1
          });
          for (let i = 0; i < this.chartOption.xAxis.data.length; i++) {
            let value: any;
            if (this.dimensions) {
              value = this.data.find((el: any) => el[this.dimensions['key']] == this.chartOption.xAxis.data[i]);
            } else {
              value = this.data.find((el: any) => el[this.timeDimension] == this.chartOption.xAxis.data[i]);
            }
            let allValues = [];
            for (let j = 0; j < this.chartMetrics.length; j++) {
              allValues.push((value ? this.metricService.formatValue(this.maxValue, value[this.chartMetrics[j]['key']], false, this.currencyFormat, this.decimalsFormat, false, this.formatValues) : 0));

              if (j > 0) {
                let triangleMarkPoint = {
                  xAxis: i,
                  yAxis: (value ? this.metricService.formatValue(this.maxValue, value[this.chartMetrics[j]['key']], false, this.currencyFormat, this.decimalsFormat, false, this.formatValues) : 0),
                  symbol: 'triangle',
                  symbolSize: [6, 4],
                  symbolRotate: 270,
                  symbolOffset: [-17.5, 0],
                  itemStyle: {
                    color: this.chartMetrics[j]['color']
                  },
                  emphasis: {
                    disabled: true
                  }
                };
                let lineMarkPoint = {
                  xAxis: i,
                  yAxis: (value ? this.metricService.formatValue(this.maxValue, value[this.chartMetrics[j]['key']], false, this.currencyFormat, this.decimalsFormat, false, this.formatValues) : 0),
                  symbol: 'rect',
                  symbolSize: [30, 2],
                  itemStyle: {
                    color: this.chartMetrics[j]['color']
                  },
                  emphasis: {
                    disabled: true
                  }
                };
                series.markPoint.data.push(triangleMarkPoint);
                series.markPoint.data.push(lineMarkPoint);
              }
            }
            let trailValue = Math.max(...allValues) - (value ? Number(this.metricService.formatValue(this.maxValue, value[this.chartMetrics[0]['key']], false, this.currencyFormat, this.decimalsFormat, false, this.formatValues)) : 0);
            series.data.push(trailValue);
          }
          this.chartOption.series.push(series);
        }
      } else {
        Object.assign(series.itemStyle, {
          color: element['color']
        });
        Object.assign(series.lineStyle, {
          color: element['color']
        });
        for (let i = 0; i < this.chartOption.xAxis.data.length; i++) {
          let value: any;
          if (this.dimensions && !this.dimensionGraph) {
            value = this.data.find((el: any) => el[this.dimensions['key']] == this.chartOption.xAxis.data[i]);
          } else if (this.dimensionGraph) {
            value = this.data.find((el: any) => el[this.timeDimension] == this.chartOption.xAxis.data[i] && el[this.dimensions['key']] == element['key']);
          } else {
            value = this.data.find((el: any) => el[this.timeDimension] == this.chartOption.xAxis.data[i]);
          }
          let pushValue = value?.[this.dimensionGraph ? this.chartMetrics[0]['key'] : element.key];
          if (pushValue) {
            if (this.hideAxis) {
              let metricArray = this.data.map((el: any) => el[element.key]);
              let maxValue = Math.max.apply(null, metricArray);
              let minValue = Math.min.apply(null, metricArray);
              pushValue = (pushValue - minValue) / (maxValue - minValue);
            } else {
              pushValue = this.metricService.formatValue(this.maxValue, pushValue, false, this.currencyFormat, this.decimalsFormat, false, this.formatValues);
            }
          } else {
            pushValue = null;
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
      if (this.dimensions) {
        this.chartOption.xAxis.data.reverse();
        this.chartOption.series.forEach((series: any) => {
          series.data.reverse();
        });
      }
      this.invertAxis();
    }
  }

  invertAxis() {
    let xAxis = Object.assign({}, this.chartOption.xAxis);
    let yAxis = Object.assign({}, this.chartOption.yAxis);
    delete this.chartOption.xAxis;
    delete this.chartOption.yAxis;
    this.chartOption.xAxis = Object.assign({}, yAxis);
    this.chartOption.yAxis = Object.assign({}, xAxis);
  }

  setLimit() {
    if (this.expanded) {
      this.limit = this.horizontal ? 9 : 16;
    } else {
      if (this.config.limit) {
        this.limit = this.config.limit;
      } else {
        if (this.dimensions) {
          this.limit = ((this.horizontal ? this.config.height : this.config.width) * 3) - 1;
        } else {
          this.limit = this.config.width * 6;
        }
      }
    }
    this.startIndex = 0;
    this.endIndex = this.limit;
  }

  navigate(direction: string) {
    if (direction == 'Next') {
      this.startIndex = this.startIndex + this.limit;
    } else if (direction == 'Previous') {
      this.startIndex = this.startIndex - this.limit;
      this.startIndex = this.startIndex < 0 ? 0 : this.startIndex;
    }
    this.setChartData();
    this.chartInstance.setOption(this.chartOption);
  }
}
