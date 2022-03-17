import { Component, Input, Output, EventEmitter, OnChanges, OnDestroy, SimpleChanges, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'dashboard-table-chart',
  templateUrl: './table-chart.component.html',
  styleUrls: ['./table-chart.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TableChartComponent implements OnChanges, OnDestroy {
  @Output() loadedEvent = new EventEmitter<any>();
  @Output() resultsArrivedEvent = new EventEmitter<any>();
  @Output() emptyEvent = new EventEmitter<any>();
  @Input() cardData: any;
  @Input() type: string;
  @Input() params: any;
  @Input() paramsChanged: number;
  @Input() globalFilterMixpanel: any;
  @Input() expanded: boolean;
  newLoad = true;
  resultArrived = false;
  resultEmpty = false;
  currencyFormat: string;
  tableValue: any;
  height: number;
  offset: number;
  limit: number;
  dataSubscription: Subscription;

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
        this.newLoad = true;
        this.tableValue = [];
        this.offset = 0;
        this.getData();
      }
    }
    if (changes.paramsChanged && this.params.report_parameters.date_range.end_date) {
      this.newLoad = true;
      this.tableValue = [];
      this.offset = 0;
      this.getData();
    }
  }

  getData() {
    if (this.newLoad) {
      this.resultArrived = false;
      this.resultsArrivedEvent.emit(false);
      this.startTime = new Date().getTime();
    }
    let params = Object.assign({}, this.params);
    Object.assign(params.report_parameters, {
      'meta_in_response': true,
      'pagination': {
        'limit': this.limit,
        'offset': this.offset
      }
    });
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.apiService.postBaseURL(this.cardData.dataURL.data.url, params).subscribe(result => {
      this.tableValue = [...this.tableValue, ...result.results];
      let nullValue = this.tableValue.findIndex((el: any) => el[this.cardData.dimension] == null);
      if (nullValue > -1) {
        this.tableValue.splice(nullValue, 1);
      }
      if (!result.next) {
        this.offset = -1;
      }
      if (this.tableValue.length > 0) {
        this.resultsArrived(false);
      } else {
        this.resultsArrived(true);
      }
    }, error => {
      this.resultsArrived(true);
    });
  }

  onScroll(event: any) {
    let element = event.target;
    let atBottom = Math.round(element.scrollHeight - element.scrollTop) === element.clientHeight;

    if (atBottom && this.offset > -1) {
      this.offset += this.limit;
      this.getData();
    }
  }

  resultsArrived(empty: boolean) {
    if (this.newLoad) {
      this.newLoad = false;
      this.resultEmpty = empty;
      this.resultArrived = true;
      this.resultsArrivedEvent.emit(true);
      this.emptyEvent.emit(empty);
      this.loadedEvent.emit(true);
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent();
      this.cdr.detectChanges();
    }
  }

  trackByFn(dimension: any, index: number, field: any) {
    return field[dimension];
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent() {
    this.mixpanelService.widgetUpdated(this.cardData.title, this.expanded, this.startTime, this.endTime, this.globalFilterMixpanel);
  }

  ngOnDestroy(): void {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
}
