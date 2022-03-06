import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'dashboard-table-chart',
  templateUrl: './table-chart.component.html',
  styleUrls: ['./table-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TableChartComponent implements OnChanges {
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() type: string;
  @Input() params: any;
  @Input() paramsChanged: number;
  @Input() globalFilterMixpanel: any;
  @Input() expanded: boolean;
  resultArrived = false;
  resultEmpty = false;
  currencyFormat: string;
  tableValue: any;
  height: number;
  offset: number;
  limit: number;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(
    private apiService: ApiService, 
    private mixpanelService: MixpanelService, 
    private cdr: ChangeDetectorRef
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.expanded) {
      this.expanded = changes.expanded.currentValue;
      this.limit = this.expanded ? 30 : 15;
      this.height = ((this.expanded ? 7 : this.cardData.height) * 108) - 20 - 100;
      if (!changes.expanded.firstChange) {
        this.tableValue = [];
        this.offset = 0;
        this.getData();
      }
    }
    if (changes.paramsChanged && this.params.report_parameters.date_range.end_date) {
      this.tableValue = [];
      this.offset = 0;
      this.getData();
    }
  }

  async getData() {
    this.resultArrived = false;
    this.resultsArrivedEvent.emit(false);
    this.startTime = new Date().getTime();
    let empty = await this.getTableData();
    this.resultsArrived(empty);
  }

  async getTableData(): Promise<boolean> {
    let empty = true;
    let params = Object.assign({}, this.params);
    Object.assign(params.report_parameters, {
      'meta_in_response': true,
      'pagination': {
        'limit': this.limit,
        'offset': this.offset
      }
    });
    await this.apiService.postBaseURL(this.cardData.dataURL.data.url, params).toPromise().then(result => {
      this.tableValue = [...this.tableValue, ...result.results];
      let nullValue = this.tableValue.findIndex((el: any) => el[this.cardData.dimension] == null);
      if (nullValue > -1) {
        this.tableValue.splice(nullValue, 1);
      }
      if (!result.next) {
        this.offset = -1;
      }
      if (this.tableValue.length > 0) {
        empty = false;
      }
      this.cdr.detectChanges();
    });

    return empty;
  }

  onScroll(event: any) {
    let element = event.target;
    let atBottom = Math.round(element.scrollHeight - element.scrollTop) === element.clientHeight;

    if (atBottom && this.offset > -1) {
      this.offset += this.limit;
      this.getTableData();
    }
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

  trackByFn(dimension: any, index: number, field: any) {
    return field[dimension];
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title, this.expanded, this.startTime, this.endTime, this.globalFilterMixpanel);
  }
}
