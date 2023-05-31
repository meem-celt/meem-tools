import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { EChartsOption } from 'echarts';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { MetricService } from 'src/app/_services/metric.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'dashboard-donut-pie-chart',
  templateUrl: './donut-pie-chart.component.html'
})
export class DonutPieChartComponent implements OnChanges {
  @Output() empty: EventEmitter<boolean> = new EventEmitter();
  @Input() config: any;
  @Input() type: string;
  @Input() data = [];
  currencyFormat: string;
  decimalsFormat: number;
  numberFormat: string;
  showPercentage = false;
  showTotal = false;
  total = 0;
  formattedTotal = '';
  values = [];
  colors: string[] = [];
  chartOption: EChartsOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: '#11131e',
      borderWidth: 0,
      formatter: (item: any) => {
        let tooltipValue: any = item.value ? Number(item.value.toFixed(this.decimalsFormat)) : 0;
        tooltipValue = this.utils.getcommaSeparatedNumber(tooltipValue, this.numberFormat);
        tooltipValue = this.utils.appendDecimals(tooltipValue, this.decimalsFormat);
        let tooltip = '<div class="m-0 d-flex flex-column"><div class="m-0 t-14 w-color"><span class="ms-3">';
        tooltip += tooltipValue + '</span></div><div class="d-flex align-items-center"><div>';
        tooltip += '<span class="oval me-2" style="background-color: ' + item.color + ';"></span></div>';
        tooltip += '<div class="sub-text l-color text-uppercase">' + item.name + '</div></div></div>';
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
    series: [
      {
        name: '',
        type: 'pie',
        radius: '80%',
        clockwise: false,
        label: {
          show: false
        },
        labelLine: {
          show: false
        },
        data: [],
        color: [],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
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
    if (changes.data?.currentValue) {
      this.setInitialValues();
      this.getData();
    }
  }

  setInitialValues() {
    this.showTotal = !!this.config['showTotal'];
    this.showPercentage = !!this.config['showPercentage'];
    if (this.config['currencyFormat']) {
      this.currencyFormat = this.config['currencyFormat'];
    }
    this.chartOption.series[0].name = this.config.title;
    if (this.type == 'Donut') {
      this.chartOption.series[0].radius = ['65%', '90%'];
    } else if (this.type == 'Pie') {
      this.chartOption.series[0].radius = '80%';
    }
  }

  getData() {
    this.chartOption.series[0].data = [];
    this.total = 0;
    this.colors = [];
    if (this.config?.dimensions && Object.keys(this.config.dimensions).length) {
      Object.entries(this.config.dimensions).forEach(([key, dimension], index) => {
        let value = Array.isArray(this.data) ? this.data.find((row: any) => row[dimension['key']] == key)[dimension['metric']] : 0;
        this.pushChartData(dimension['name'] ?? key, value, dimension['color'] ?? this.config?.colors?.[index]);
      });
    } else if (this.config?.metrics && Object.keys(this.config.metrics).length) {
      let data = Array.isArray(this.data) ? this.data[0] : this.data;
      Object.entries(this.config.metrics).forEach(([key, metric], index) => {
        this.pushChartData(metric['name'] ?? key, data[key], metric['color'] ?? this.config?.colors?.[index]);
      });
      if (this.config?.showTotal && this.config.showTotal !== true) {
        this.total = data[this.config.showTotal];
      }
    } else {
      let dimension = '';
      let metric = [];
      let data = Array.isArray(this.data) ? this.data[0] : this.data;
      for (let i = 0; i < Object.keys(data).length; i++) {
        let key = Object.keys(data)[i];
        let value = data[key];

        if (typeof value == 'number') {
          metric.push(key)
        } else {
          dimension = key;
        }
      }

      if (dimension) {
        this.data.forEach((row, index) => {
          this.pushChartData(row[dimension], row[metric[0]], this.config?.colors?.[index]);
        });
      } else {
        Object.entries(this.data).forEach(([key, metric], index) => {
          this.pushChartData(key, metric, this.config?.colors?.[index]);
        });
        if (this.config?.showTotal && this.config.showTotal !== true) {
          this.total = data[this.config.showTotal];
        }
      }
    }
    if (this.total == 0) {
      this.empty.emit(true);
      return;
    }
    this.formattedTotal = this.metricService.formatValue(null, this.total, false, this.currencyFormat, this.decimalsFormat);
    this.values.forEach(value => {
      value['formattedValue'] = this.metricService.formatValue(null, value.value, false, this.currencyFormat, this.decimalsFormat) + ' ' + this.metricService.percentage(this.showPercentage, this.total, value.value);
      value['tooltipValue'] = value.value ? this.utils.getcommaSeparatedNumber(Number(value.value.toFixed(this.decimalsFormat)), this.numberFormat) : '';
      if (value['tooltipValue']) {
        value['tooltipValue'] = this.utils.appendDecimals(value['tooltipValue'], this.decimalsFormat);
      }
    });
    this.chartOption.series[0].color = [...this.colors];
    if (this.type == 'Donut' && this.showTotal) {
      this.chartOption.series[0].label = {
        color: '#FFF',
        fontSize: this.config.height == 2 ? '22' : '14',
        position: 'center',
        formatter: () => {
          return this.formattedTotal;
        }
      }
    }
  }

  pushChartData(name: string, value: any, color?: string) {
    value = value ?? 0;
    color = color ?? this.dataShare.getRandomColor(this.colors);
    this.colors.push(color);
    this.chartOption.series[0].data.push({ name, value });
    this.values.push({ name, value, color });
    this.total += value;
  }
}
