import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'dashboard-table-chart',
  templateUrl: './table-chart.component.html',
  styleUrls: ['./table-chart.component.scss']
})
export class TableChartComponent implements OnChanges {
  @Output() expandEmit: EventEmitter<boolean> = new EventEmitter();
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() type: string;
  @Input() params: any;
  @Input() paramsChanged: number;
  resultArrived = false;
  resultEmpty = false;
  currencyFormat: string;
  tableValue: any;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private apiService: ApiService, private mixpanelService: MixpanelService) { }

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
    this.apiService.postBaseURL(this.cardData.dataURL.data.url, this.params).subscribe(result => {
      if (result.length > 1) {
        this.tableValue = result;
        let nullValue = this.tableValue.findIndex(el => el[this.cardData.dimension] == null);
        if (nullValue > -1) {
          this.tableValue.splice(nullValue, 1);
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
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title, false, this.startTime, this.endTime);
  }
}
