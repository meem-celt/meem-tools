import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { Utility } from 'src/app/_helper/utils';
import { toDate, addYears, startOfYear, endOfYear } from 'date-fns';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { EChartsOption } from 'echarts';

@Component({
  selector: 'app-donut-pie-chart',
  templateUrl: './donut-pie-chart.component.html'
})
export class DonutPieChartComponent implements OnInit {
  @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() type: string;
  resultArrived = false;
  resultEmpty = false;
  currencyFormat: string;
  showPercentage = false;
  showTotal = false;
  total = 0;
  values = {};
  params = {
    'report_parameters': {
      'date_range': {
        'start_date': '',
        'end_date': ''
      },
      'metrics': [],
      'dimensions': []
    }
  };
  maxValue: any;
  chartMetrics = [];
  colors = [];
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
      position: (point, params, dom, rect, size) => {
        let x = point[0];
        let y = point[1];
        let viewWidth = size.viewSize[0];
        let boxWidth = size.contentSize[0];
        let boxHeight = size.contentSize[1];
        let posX = 0;
        let posY = 0;
        
        if (this.cardData.card_type_name != 'A2V') {
          posX = x + 15; 
        } else {
          if (x + 15 > viewWidth - boxWidth - 5) {
            posX = viewWidth - boxWidth - 5; 
          } else {
            posX = x + 15;
          }
        }
        if (y < boxHeight) {
          posY = 5; 
        } else {
          posY = y - boxHeight;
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

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService, private preference: PrefrencesService,
    private mixpanelService: MixpanelService) {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }

  ngOnInit(): void {
    this.showTotal = !!this.cardData.chart_meta['showTotal'];
    this.showPercentage = !!this.cardData.chart_meta['showPercentage'];
    this.colors = [...this.cardData.colors];
    this.chartOption.series[0].color = [...this.cardData.colors];
    this.chartOption.series[0].name = this.cardData.title;
    if (this.type == 'Donut') {
      this.chartOption.series[0].radius = ['65%', '90%'];
    } else if (this.type == 'Pie') {
      this.chartOption.series[0].radius = '80%';
    }
    let metrics = [];
    let dimensions = [];
    this.cardData.chart_meta.metrics.forEach((element: any) => {
      metrics.push(element.key);
    });
    if (this.cardData.chart_meta.dimension) {
      dimensions.push(this.cardData.chart_meta.dimension);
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
    this.chartOption.series[0].data = [];
    this.chartMetrics = [];
    this.apiService.postBaseURL(this.cardData.dataURL.data.url, this.params).subscribe(result => {
      let allArray = [];
      if (this.cardData.chart_meta['dimensionGraph']) {
        result.forEach((row: any) => {
          if (row[this.cardData.chart_meta.dimension] !== null) {
            let value = row[this.cardData.chart_meta.metrics[0].key + '__sum'] === null ? 0 : row[this.cardData.chart_meta.metrics[0].key + '__sum'];
            this.chartOption.series[0].data.push({ 'name': row[this.cardData.chart_meta.dimension], 'value': value });
            this.values[row[this.cardData.chart_meta.dimension]] = value;
            allArray.push(value);
            this.total += value;
          }
        });
      } else {
        result = result[0];
        this.cardData.chart_meta.metrics.forEach((element: any) => {
          let value = result[element.key + '__sum'] === null ? 0 : result[element.key + '__sum'];
          this.chartOption.series[0].data.push({ 'name': element.name, 'value': value });
          this.values[element.name] = value;
          allArray.push(value);
          this.total += value;
        });
      }
      allArray.push(this.total);
      this.maxValue = Math.max.apply(null, allArray);
      this.maxValue = NumberFormat.nFormatter(this.maxValue, 2, 'en-US');
      if (this.type == 'Donut' && this.showTotal) {
        this.chartOption.series[0].label = {
          color: '#FFF',
          fontSize: this.cardData.card_type_name == 'A2V' ? '24' : '14',
          position: 'center',
          formatter: () => {
            return this.formatValue(this.total);
          }
        }
      }
      console.log(this.chartOption.series[0]);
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
    return Number(NumberFormat.nFormatter(value, 2, 'en-US', this.maxValue.si)) + ' ' + this.maxValue.symbol;
  }

  percentage(value: number) {
    if (this.showPercentage) {
      return '(' + ((value / this.total) * 100).toFixed(2) + '%)';
    } else {
      return '';
    }
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title, false, this.startTime, this.endTime);
  }
}
