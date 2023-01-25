import { Component, Input, Output, EventEmitter, OnInit, OnChanges, OnDestroy, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { EChartsOption } from 'echarts';
import { Subscription } from 'rxjs';

@Component({
  selector: 'dashboard-donut-pie-chart',
  templateUrl: './donut-pie-chart.component.html'
})
export class DonutPieChartComponent implements OnInit, OnChanges, OnDestroy {
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() type: string;
  @Input() params: any;
  @Input() paramsChanged: number;
  @Input() filtersMixpanel: any;
  resultArrived = false;
  resultEmpty = false;
  currencyFormat: string;
  showPercentage = false;
  showTotal = false;
  dimensionGraph = false;
  total = 0;
  values = [];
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
  dataSubscription: Subscription;
  decimalsFormat: number;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService, 
    private preference: PrefrencesService,
    private mixpanelService: MixpanelService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
      this.decimalsFormat = result.filter(el => el['name'] == 'decimals_locale')[0]['value'];
    });
    if (this.cardData.chart_meta) {
      this.showTotal = !!this.cardData.chart_meta['showTotal'];
      this.showPercentage = !!this.cardData.chart_meta['showPercentage'];
      this.dimensionGraph = !!this.cardData.chart_meta['dimensionGraph'];
      if (this.cardData.chart_meta['currencyFormat']) {
        this.currencyFormat = this.cardData.chart_meta['currencyFormat'];
      }
    }
    this.colors = [...this.cardData.colors];
    this.chartOption.series[0].color = [...this.cardData.colors];
    this.chartOption.series[0].name = this.cardData.title;
    if (this.type == 'Donut') {
      this.chartOption.series[0].radius = ['65%', '90%'];
    } else if (this.type == 'Pie') {
      this.chartOption.series[0].radius = '80%';
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.paramsChanged) {
      this.resultArrived = false;
      this.resultsArrivedEvent.emit(false);
      if (this.params.report_parameters.date_range.end_date) {
        this.getData();
      }
    }
  }

  getData() {
    this.startTime = new Date().getTime();
    this.chartOption.series[0].data = [];
    this.chartMetrics = [];
    this.total = 0;
    this.values = [];
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.apiService.postBaseURL(this.cardData.dataURL.data.url, this.params).subscribe(result => {
      if (this.dimensionGraph) {
        let nullValue = result.findIndex((el: any) => el[this.cardData.dimension] == null);
        if (nullValue > -1) {
          let emptyNull = true;
          if (!this.cardData?.chart_meta?.hideOthers) {
            this.cardData.metrics.forEach((element: any) => {
              if (result[nullValue][element.key + '__sum']) {
                emptyNull = false;
              }
            });
          }
          if (!emptyNull) {
            result[nullValue][this.cardData.dimension] = 'Others';
          } else {
            result.splice(nullValue, 1);
          }
        }
      }
      if (result.length) {
        let allArray = [];
        if (this.dimensionGraph) {
          let dimensions = this.cardData.chart_meta?.dimensions;
          if (dimensions?.length) {
            dimensions.forEach((dimension: any) => {
              let name = dimension?.name ? dimension.name : dimension.key;
              let row = result.find((row: any) => row[this.cardData.dimension] == dimension.key);
              let value = 0;
              let key = dimension?.metric ? dimension.metric : (this.cardData.metrics[0].key + '__sum');
              if (row) {
                value = row[key] === null ? 0 : row[key];
              }
              this.chartOption.series[0].data.push({ 'name': name, 'value': value });
              this.values.push({ 'name': name, 'value': value });
              allArray.push(value);
              this.total += value;
            });
            if (this.total == 0) {
              this.resultsArrived(true);
              return;
            }
          } else {
            result.forEach((row: any) => {
              let value = row[this.cardData.metrics[0].key + '__sum'] === null ? 0 : row[this.cardData.metrics[0].key + '__sum'];
              this.chartOption.series[0].data.push({ 'name': row[this.cardData.dimension], 'value': value });
              this.values.push({ 'name': row[this.cardData.dimension], 'value': value });
              allArray.push(value);
              this.total += value;
            });
          }
        } else {
          result = result[0];
          this.cardData.metrics.forEach((element: any) => {
            let value = result[element.key + '__sum'] === null ? 0 : result[element.key + '__sum'];
            this.chartOption.series[0].data.push({ 'name': element.name, 'value': value });
            this.values.push({ 'name': element.name, 'value': value });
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
            fontSize: this.cardData.card_type_name == 'A2V' ? '22' : '14',
            position: 'center',
            formatter: () => {
              return this.formatValue(this.total);
            }
          }
        }
        this.resultsArrived(false);
      } else {
        this.resultsArrived(true);
      }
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
    this.cdr.detectChanges();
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
