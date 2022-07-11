import { Component, Input, SimpleChanges } from '@angular/core';
import { endOfMonth, format, startOfMonth } from 'date-fns';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'revenue-recon-widget',
  templateUrl: './revenue-recon-widget.component.html',
  styleUrls: ['./revenue-recon-widget.component.scss']
})
export class RevenueReconWidget {
  @Input() metaData: any;
  @Input() filters: any;
  @Input() internalFilter: boolean = false;
  datas: any;
  enableFilter = false;
  widgets = [];
  prevFilter: any;
  loaded: boolean = false;
  isNaN: Function = Number.isNaN;
  start_date = format(startOfMonth(new Date()), "yyyy-MM-dd");
  constructor(private service: ApiService) {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.metaData && changes.metaData.currentValue && changes.metaData.currentValue['params']) {
      this.loaded = false;
      this.getMetaData(changes.metaData.currentValue);
      this.datas = changes.metaData.currentValue;
    }

    if (changes.filters && changes.filters.currentValue && changes.filters.currentValue && !this.internalFilter) {
      if (this.enableFilter) {
        let filters = Object.assign({},changes.filters.currentValue);
        if (Object.keys(filters).length > 0 && JSON.stringify(this.prevFilter) !== JSON.stringify(filters)) {
          this.prevFilter = filters;
          this.loaded = false;
          let date = filters['month'];
          delete filters['month'];
          this.datas ? this.getMetaData(this.datas, date, filters) : '';
        }
      } else {
        this.enableFilter = this.datas ? true : false;
      }
    }
  }

  getMetaData(data, date?: any, filters?: any) {
    let params = data['params'];
    if (params['report_parameters'].hasOwnProperty('date_range')) {
      params['report_parameters']['date_range']['start_date'] = date ? date : this.start_date;
      params['report_parameters']['date_range']['end_date'] = format(endOfMonth(new Date(date ? date : this.start_date)), "yyyy-MM-dd");
    }
    if (filters && Object.keys(filters).length > 0) {
      Object.entries(filters).forEach(([key, value]: any) => {
        params['report_parameters'][key] = value
        delete filters[key];
      })
    }
    this.service.getDashboardMetrics(params, filters).subscribe(result => {
      if (result.length > 0) {
        this.metaData = data.dataDict;
        this.metaData.sort((a, b) => a.pos - b.pos);
        this.metaData.map(ele => ele['value'] = Number(result[0][ele['key']].toFixed(2)));
        this.widgets = this.metaData;
        this.loaded = true;
      } else {
        this.setDefaultValues(data.dataDict);
      }
    }, (error => {
      this.setDefaultValues(data.dataDict);
    }));
  }

  setDefaultValues(dataDict) {
    this.metaData = dataDict;
    this.metaData.sort((a, b) => a.pos - b.pos);
    this.metaData.map(ele => ele['value'] = 0);
    this.widgets = this.metaData;
    this.loaded = true;
  }
}
