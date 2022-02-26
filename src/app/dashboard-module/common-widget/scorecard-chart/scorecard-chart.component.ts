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
  mainValue: string;
  subValue: number;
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

  constructor(private apiService: ApiService, 
    private preference: PrefrencesService, 
    private mixpanelService: MixpanelService) { }

  ngOnInit(): void {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
    let metrics = [];
    this.cardData.metrics.forEach((element: any) => {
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
      let value = NumberFormat.nFormatter((result[this.cardData.metrics[0].key + '__sum'] ? result[this.cardData.metrics[0].key + '__sum'] : 0), 2, this.currencyFormat);
      this.mainValue = value['value'] + ' ' + value['symbol'];
      this.resultsArrived(false);
    }, error => {
      this.resultsArrived(true);
    });
    let subParams = Object.assign({}, this.params);
    subParams.report_parameters.date_range.start_date = Utility.toISOLocal(toDate(startOfYear(addYears(new Date(), -1)))).split('T')[0];
    subParams.report_parameters.date_range.end_date = Utility.toISOLocal(toDate(new Date())).split('T')[0];
    subParams.report_parameters['time_dimension'] = 'year';
    subParams.report_parameters['order_by'] = [
      {
        'field_name': 'year'
      }
    ];
    this.apiService.postBaseURL(this.cardData.dataURL.data.url, subParams).subscribe(result => {
      let currentYearValue = result[0][this.cardData.metrics[0].key + '__sum'] ? result[0][this.cardData.metrics[0].key + '__sum'] : 0;
      let previousYearValue = result[1][this.cardData.metrics[0].key + '__sum'] ? result[1][this.cardData.metrics[0].key + '__sum'] : 0;
      this.subValue = (previousYearValue == 0 ? 0 : parseFloat((((currentYearValue - previousYearValue) / previousYearValue) * 100).toFixed(2)));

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

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title, false, this.startTime, this.endTime);
  }
}
