import { Component, Input, SimpleChanges } from '@angular/core';
import { endOfMonth, format, startOfMonth } from 'date-fns/esm';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'revenue-recon-widget',
  templateUrl: './revenue-recon-widget.component.html',
  styleUrls: ['./revenue-recon-widget.component.scss']
})
export class RevenueReconWidget {
  @Input() metaData: any;
  @Input() dimensionFilters: any;
  params: any;
  enableFilter = false;
  widgets = [];
  prevFilter: any;
  loaded: boolean = false;
  isNaN: Function = Number.isNaN;
  start_date = format(startOfMonth(new Date()), "yyyy-MM-dd");
  constructor(private service: ApiService) {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.metaData?.currentValue?.['params'] && changes?.metaData?.currentValue?.dataDict) {
      this.loaded = false;
      this.params = changes.metaData.currentValue['params'];
      this.metaData = changes.metaData.currentValue.dataDict;
      this.updateDateParam(this.start_date);
    }

    if (Array.isArray(changes.dimensionFilters.currentValue) && changes.dimensionFilters.currentValue.length > 0) {
      let currentValue = changes.dimensionFilters.currentValue;
      this.loaded = false;
      let index = currentValue.findIndex(filter => filter?.field == 'date_range');
      let dateParam = currentValue.splice(index, 1);
      this.updateDateParam(dateParam[0]?.['value']);
      this.params['report_parameters']['dimension_filters'] = [];
      if (currentValue.length > 0) {
        let filter = { "filters": currentValue };
        this.params['report_parameters']['dimension_filters'].push(filter);
      }
    }
    this.getMetaData();
  }

  updateDateParam(date) {
    if (this.params['report_parameters'].hasOwnProperty('date_range') && date) {
      this.params['report_parameters']['date_range']['start_date'] = date;
      this.params['report_parameters']['date_range']['end_date'] = format(endOfMonth(new Date(date)), "yyyy-MM-dd");
    }
  }

  getMetaData() {
    this.service.getDashboardMetrics(this.params, {}).subscribe({ next: result => {
      if (result.length > 0) {
        this.metaData.sort((a, b) => a.pos - b.pos);
        this.metaData.map(ele => ele['value'] = Number(result[0][ele['key']].toFixed(2)));
        this.widgets = this.metaData;
        this.loaded = true;
      } else {
        this.setDefaultValues();
      }
    }, error: error => {
      this.setDefaultValues();
    }});
  }

  setDefaultValues() {
    this.metaData.sort((a, b) => a.pos - b.pos);
    this.metaData.map(ele => ele['value'] = 0);
    this.widgets = this.metaData;
    this.loaded = true;
  }
}
