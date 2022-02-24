import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { Utility } from 'src/app/_helper/utils';
import { toDate, addYears, startOfYear, endOfYear } from 'date-fns';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-scorecard-chart',
  templateUrl: './scorecard-chart.component.html'
})
export class ScorecardChartComponent implements OnInit {
  @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() type: string;
  resultArrived = false;
  resultEmpty = false;
  currencyFormat: string;
  mainValue: any;
  params = {
    'report_parameters': {
      'date_range': {
        'start_date': '',
        'end_date': ''
      },
      'metrics': []
    }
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
    let metrics = [];
    this.cardData.chart_meta.metrics.forEach((element: any) => {
      metrics.push(element.key);
    });
    this.params.report_parameters.metrics = [...metrics];
    this.params.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfYear(addYears(new Date(), -2)))).split('T')[0];
    this.params.report_parameters.date_range.end_date = Utility.toISOLocal(toDate(endOfYear(addYears(new Date(), -2)))).split('T')[0];
    this.getData();
  }

  getData() {
    this.startTime = new Date().getTime();
    this.resultArrived = false;
    this.resultsArrivedEvent.emit(false);
    this.apiService.postBaseURL(this.cardData.dataURL.data.url, this.params).subscribe(result => {
      result = result[0];
      let value = NumberFormat.nFormatter(result[this.cardData.chart_meta.metrics[0].key + '__sum'], 2, 'en-US');
      this.mainValue = value['value'] + ' ' + value['symbol'];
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

  // formatValue(value: number) {
  //   return Number(NumberFormat.nFormatter(value, 2, 'en-US', this.maxValue.si)) + ' ' + this.maxValue.symbol;
  // }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title, false, this.startTime, this.endTime);
  }
}
