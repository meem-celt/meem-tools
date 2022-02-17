import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { IChartistData, IPieChartOptions } from 'chartist';
import ChartistFillDonut from 'chartist-plugin-fill-donut';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { Utility } from 'src/app/_helper/utils';
import { toDate, startOfMonth, addMonths } from 'date-fns';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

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
  colors = ['purpley', 'ash-gray', 'barbie-pink'];
  widgetData: IChartistData = { series: [], labels: [] };
  widgetOptions: IPieChartOptions;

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
      this.widgetOptions = {
        showLabel: false,
        donut: true,
        height: (this.cardData.height * 60) + 'px',
        donutWidth: (this.cardData.height * 6),
        donutSolid: true,
        plugins: []
      };
    } else if (this.type == 'Pie') {
      this.widgetOptions = {
        showLabel: false,
        donut: false,
        height: (this.cardData.height * 55) + 'px',
        plugins: []
      };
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
    this.widgetData.series = [];
    this.widgetData.labels = [];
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
          let chartData = [];
          this.cardData.chart_meta.values.forEach((element: any, index: number) => {
            let key = element.key + this.keySuffix;
            if (!element.center && result.hasOwnProperty(key) && parseInt(result[key]) != 0) {
              chartData.push({ 'name': element.name, 'data': Math.abs(result[key]), 'className': this.colors[index] });
            }
            this.values[key] = Math.abs(result[key]);
          });
          this.widgetData.series = chartData;
    
          let allArray = [];
          this.cardData.chart_meta.values.forEach((element: any) => {
            let key = element.key + this.keySuffix;
            allArray.push(Math.abs(result[key]));
          });
          let max = Math.max.apply(null, allArray);
          max = NumberFormat.nFormatter(max, 2, 'en-US');
          this.cardData.chart_meta.values.forEach((element: any) => {
            let key = element.key + this.keySuffix;
            this.values[key] = Number(NumberFormat.nFormatter(this.values[key], 2, 'en-US', max.si)) + ' ' + max.symbol;
          });
    
          if (this.type == 'Donut') {
            let centerKey = this.cardData.chart_meta.values.find(el => el.center).key + this.keySuffix;
            let centerText = ChartistFillDonut({
              items: [
                {
                  content: '<h5 class="t-18 w-color">' + this.values[centerKey] + '</h5>'
                }
              ]
            })
            this.widgetOptions.plugins.push(centerText);
          }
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

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title ? this.cardData.title : '', false, this.startTime, this.endTime);
  }
}
