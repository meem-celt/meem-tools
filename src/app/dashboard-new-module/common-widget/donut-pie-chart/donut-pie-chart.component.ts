import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { EChartsOption } from 'echarts';

@Component({
  selector: 'dashboard-donut-pie-chart',
  templateUrl: './donut-pie-chart.component.html'
})
export class DonutPieChartComponent implements OnChanges {
  @Input() config: any;
  @Input() type: string;
  @Input() data = [];
  currencyFormat: string;
  decimalsFormat: number;
  showPercentage = false;
  showTotal = false;
  total = 0;
  maxValue: any;
  values = [];
  chartOption: EChartsOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: '#11131e',
      borderWidth: 0,
      formatter: (item: any) => {
        let test = '<div class="m-0 d-flex flex-column"><div class="m-0 t-14 w-color"><span class="ml-3">';
        test += this.formatValue(item.value) + '</span></div><div class="d-flex align-items-center"><div>';
        test += '<span class="oval mr-2" style="background-color: ' + item.color + ';"></span></div>';
        test += '<div class="sub-text l-color text-uppercase">' + item.name + '</div></div></div>';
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

  constructor(private preference: PrefrencesService) {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
      this.decimalsFormat = result.filter(el => el['name'] == 'decimals_locale')[0]['value'];
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.data) {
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
    this.chartOption.series[0].color = [...Object.values(this.config?.dimensions ?? this.config.metrics)].map(el => el['color']);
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
    let allArray = [];
    if (this.config?.dimensions) {
      Object.entries(this.config.dimensions).forEach(([key, dimension]) => {
        let row = this.data.find((row: any) => row[this.config.dimension] == key);
        let value = row[dimension['metric']] ?? 0;
        this.chartOption.series[0].data.push({ 'name': dimension['name'], 'value': value });
        this.values.push({ 'name': dimension['name'], 'value': value, 'color': dimension['color'] });
        allArray.push(value);
        this.total += value;
      });
    } else {
      Object.entries(this.config.metrics).forEach(([key, metric]) => {
        let value = this.data[0][key] === null ? 0 : this.data[0][key];
        this.chartOption.series[0].data.push({ 'name': metric['name'], 'value': value, 'color': metric['color'] });
        allArray.push(value);
        this.total += value;
      });
    }
    allArray.push(this.total);
    this.maxValue = Math.max.apply(null, allArray);
    this.maxValue = NumberFormat.nFormatter(this.maxValue, 2, this.currencyFormat);
    if (this.type == 'Donut' && this.showTotal) {
      this.chartOption.series[0].label = {
        color: '#FFF',
        fontSize: this.config.card_type_name == 'A2V' ? '22' : '14',
        position: 'center',
        formatter: () => {
          return this.formatValue(this.total);
        }
      }
    }
  }

  formatValue(value: number) {
    return Number(NumberFormat.nFormatter(value, this.decimalsFormat, this.currencyFormat, this.maxValue.si)) + ' ' + this.maxValue.symbol;
  }

  percentage(value: number) {
    if (this.showPercentage) {
      return '(' + (this.total != 0 ? ((value / this.total) * 100).toFixed(2) : 0) + '%)';
    } else {
      return '';
    }
  }
}
