import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { Utility } from 'src/app/_helper/utils';
import { toDate, addMonths, addYears, startOfYear, endOfYear, addDays, differenceInMonths, format } from 'date-fns';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-line-bar-chart',
  templateUrl: './line-bar-chart.component.html',
  styleUrls: ['./line-bar-chart.component.scss']
})
export class LineBarChartComponent implements OnInit {
  @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() type: string;
  resultArrived = false;
  resultEmpty = false;
  metric: string;
  params = {
    'report_parameters': {
      'time_dimension': 'monthly',
      'date_range': {
        'start_date': '',
        'end_date': ''
      },
      'metrics': [],
      'order_by': [
        {
          'field_name': 'month'
        }
      ]
    }
  };
  maxValue: any;
  chartOption = {
    grid: {
      left: 65,
      top: 30,
      right: 40,
      bottom: 45
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#11131e',
      borderWidth: 0,
      formatter: (item: any) => {
        console.log(item[0]);
        let test = '<div class="m-0 d-flex flex-column"><div class="m-0 t-14 w-color"><span class="ml-3">';
        test += item[0].value + ' ' + this.maxValue.symbol + '</span></div><div class="d-flex align-items-center"><div>';
        test += '<span class="oval mr-2" style="background-color: ' + item[0].color + ';"></span></div>';
        test += '<div class="sub-text l-color text-uppercase">' + item[0].name + '</div></div></div>';
        return test;
      },
      position: (point, params, dom, rect, size) => {
        let x = point[0];
        let y = point[1];
        let viewWidth = size.viewSize[0];
        let viewHeight = size.viewSize[1];
        let boxWidth = size.contentSize[0];
        let boxHeight = size.contentSize[1];
        let posX = 0;
        let posY = 0;
        
        if (x >= viewWidth / 2) {
          posX = x - boxWidth - 15; 
        } else {
          posX = x + 15; 
        }
        if (y + 15 > viewHeight - boxHeight - 5) {
          posY = viewHeight - boxHeight - 5; 
        } else {
          posY = y + 15;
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
        interval: 0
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
        formatter: (value, index) => {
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
    series: [
      {
        type: 'line',
        data: [],
        lineStyle: {
          color: '#19d27e',
          width: 4
        }
      }
    ]
  };

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService, private mixpanelService: MixpanelService) { }

  ngOnInit(): void {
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
      Object.assign(this.chartOption.series[0], {
        smooth: !!this.cardData.chart_meta['smooth'],
        showSymbol: false,
        symbol: 'circle',
        symbolSize: 10,
        itemStyle: {
          color: '#19d27e',
          borderColor: 'white',
          borderWidth: 4
        }
      });
    } else if (this.type == 'Bar') {
      Object.assign(this.chartOption.tooltip, {
        axisPointer: {
          type: 'shadow',
          shadowStyle: {
            color: '#228cff',
            opacity: 0.25
          }
        }
      });
      Object.assign(this.chartOption.series[0], {
        type: 'bar',
        itemStyle: {
          color: '#19d27e'
        }
      });
    }
    Object.assign(this.chartOption.series[0], {
      name: this.cardData.title
    });
    this.metric = this.cardData.chart_meta.metric;
    this.params.report_parameters.metrics.push(this.metric);
    this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfYear(addYears(new Date(), -2)))).split('T')[0];
    this.params.report_parameters.date_range.end_date = Utility.toISOLocal(toDate(endOfYear(addYears(new Date(), -2)))).split('T')[0];
    this.getData();
  }

  getData() {
    this.startTime = new Date().getTime();
    this.resultArrived = false;
    this.resultsArrivedEvent.emit(false);
    this.chartOption.series[0].data = [];
    this.apiService.postBaseURL(this.cardData.dataURL, this.params).subscribe(result => {
      let allArray = [];
      result = this.reduceResponse(result);
      result.forEach((element: any) => {
        allArray.push(element[this.metric + '__sum']);
      });
      this.maxValue = Math.max.apply(null, allArray);
      this.maxValue = NumberFormat.nFormatter(this.maxValue, 2, 'en-US');
      for (let i = 0; i < differenceInMonths(addDays(endOfYear(addYears(new Date(), -2)), 1), startOfYear(addYears(new Date(), -2))); i++) {
        let month = addMonths(startOfYear(addYears(new Date(), -2)), i);
        this.chartOption.xAxis.data.push(format(month, "MMM '\''") + format(month, "yy"));
        let value = result.find(el => el['monthly'] == Utility.toISOLocal(addMonths(startOfYear(addYears(new Date(), -2)), i)).split('T')[0]);
        if (value) {
          this.chartOption.series[0].data.push(this.formatValue(value[this.metric + '__sum']));
        } else {
          this.chartOption.series[0].data.push(0);
        }
      }
      setTimeout(() => {
        this.resultArrived = true;
        this.resultEmpty = false;
        this.resultsArrivedEvent.emit(true);
        this.emptyEvent.emit(false);
        this.loadedEvent.emit(true);
      }, 500);
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
    });
  }

  formatValue(value: number) {
    return Number(NumberFormat.nFormatter(value, 2, 'en-US', this.maxValue.si));
  }

  reduceResponse(data) {
    let refinedData = [];
    let months = data.map(item => item.monthly);
    months = months.filter((v, i, a) => a.indexOf(v) === i).sort();
    months.forEach(month => {
      let currentMonthData = data.filter(obj => obj.monthly === month);
      let totalForMonth = currentMonthData.reduce((accumulator, data) => {
        return accumulator + data[this.metric + '__sum'];
      }, 0);

      let dataObj = {};
      dataObj['monthly'] = month;
      dataObj[this.metric + '__sum'] = totalForMonth;

      refinedData.push(dataObj);
    })
    return refinedData;
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title, false, this.startTime, this.endTime);
  }
}
