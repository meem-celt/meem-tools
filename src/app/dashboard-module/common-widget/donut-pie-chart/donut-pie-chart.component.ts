import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { Utility } from 'src/app/_helper/utils';
import { toDate, startOfMonth, addMonths } from 'date-fns';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { EChartsOption } from 'echarts';

@Component({
  selector: 'app-donut-pie-chart',
  templateUrl: './donut-pie-chart.component.html',
  styleUrls: ['./donut-pie-chart.component.scss']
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
  keySuffix = '';
  values = {};
  params = {
    'report_parameters': {
      'date_range': {
        'start_date': '',
        'end_date': ''
      },
      'metrics': []
    }
  };
  maxValue: any;
  colors = ['#7b40ff', '#acacb5', '#fc4dc5'];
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
        name: 'Inventory',
        type: 'pie',
        radius: '80%',
        label: {
          show: false
        },
        labelLine: {
          show: false
        },
        data: [],
        color: this.colors,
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
    if (this.type == 'Donut') {
      this.chartOption.series[0].radius = ['65%', '90%'];
    } else if (this.type == 'Pie') {
      this.chartOption.series[0].radius = '80%';
    }
    if (this.cardData.chart_meta.keySuffix) {
      this.keySuffix = this.cardData.chart_meta.keySuffix;
    }
    let metrics = [];
    this.cardData.chart_meta.values.forEach((element: any) => {
      this.values[element.key + this.keySuffix] = '0';
      metrics.push(element.key);
    });
    this.params.report_parameters.metrics = [...metrics];
    this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfMonth(addMonths(new Date(), -8)))).split('T')[0];
    this.params.report_parameters.date_range.end_date = addMonths(new Date(), -8).toISOString().split('T')[0];
    this.getData();
  }

  getData() {
    this.startTime = new Date().getTime();
    this.resultArrived = false;
    this.resultsArrivedEvent.emit(false);
    this.chartOption.series[0].data = [];
    this.apiService.postBaseURL(this.cardData.dataURL, this.params).subscribe(result => {
      setTimeout(() => {
        if (Array.isArray(result) && result.length === 0) {
          this.resultEmpty = true;
          this.emptyEvent.emit(true);
        } else {
          // if (typeof result === "object" && !Array.isArray(result) && result !== null) {
          //   result = [result];
          // }
          // result = result[0];
          let result = {"inventory__sum": 48640845, "unfilled__sum": 9966526, "impressions__sum": 38021421, "unconverted_code_serves__sum": 652898};
          this.cardData.chart_meta.values.forEach((element: any) => {
            let key = element.key + this.keySuffix;
            this.values[key] = Math.abs(result[key]);
          });
    
          let allArray = [];
          this.cardData.chart_meta.values.forEach((element: any) => {
            let key = element.key + this.keySuffix;
            allArray.push(Math.abs(result[key]));
          });
          this.maxValue = Math.max.apply(null, allArray);
          this.maxValue = NumberFormat.nFormatter(this.maxValue, 2, 'en-US');
          this.cardData.chart_meta.values.forEach((element: any) => {
            let key = element.key + this.keySuffix;
            this.values[key] = this.formatValue(this.values[key]);
            if (result.hasOwnProperty(key) && parseInt(result[key]) != 0) {
              if (!element.center) {
                this.chartOption.series[0].data.push({ 'name': element.name, 'value': Math.abs(result[key]) });
              } else if (this.type == 'Donut') {
                this.chartOption.series[0].label = {
                  color: '#FFF',
                  fontSize: this.cardData.card_type_name == 'A2V' ? '24' : '14',
                  position: 'center',
                  formatter: () => {
                    return this.values[key];
                  },
                }
              }
            }
          });
          this.resultEmpty = false;
          this.emptyEvent.emit(false);
        }
        this.resultArrived = true;
        this.resultsArrivedEvent.emit(true);
        this.loadedEvent.emit(true);
      }, 500);
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    })
  }

  formatValue(value: number) {
    return Number(NumberFormat.nFormatter(value, 2, 'en-US', this.maxValue.si)) + ' ' + this.maxValue.symbol;
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title ? this.cardData.title : '', false, this.startTime, this.endTime);
  }
}
