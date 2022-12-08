import { Component, OnInit } from '@angular/core';
import { endOfMonth, format, startOfMonth } from 'date-fns/esm';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'revenue-recon-wrapper',
  templateUrl: './revenue-recon-wrapper.component.html'
})
export class RevenueReconWrapperComponent implements OnInit {
  title = "Revenue Recon";
  componentName = "RevenueReconComponent";
  page = "revenueRecon";
  limit: any;
  params: any;
  tabConfig: any;
  metaData: any;
  filterKeys = [];
  data: any;
  prevFilters: any;
  formFilters: any;
  dataTableId: number;
  initialLoad = false;
  dimensions: any;
  dimensionFilters = [];
  constructor(private dataShare: DataShareService, private service: ApiService) { }

  ngOnInit(): void {
    this.dataShare.getGlobalFilter().subscribe(filters => {
      let filter = {};
      if (Object.keys(filters).length > 0) {
        this.initialLoad = true;
        Object.entries(filters).forEach(([key, value]: any) => {
          if (key == 'month' && this.params['report_parameters'].hasOwnProperty('date_range')) {
            filter['date_range'] = value;
          } else if (!value || (Array.isArray(value) && value.length==0)) {
            delete filters[key];
          } else {
            this.filterKeys.find(ele => {
              if (ele.key == key) {
                filter[key] = value.map(val => val[ele.filter]);
              }
            });
          }
        });
      }
      Object.keys(filter).length > 0 ? this.updateParams(filter) : true;
    });

    if (this.componentName) {
      this.service.getComponentConfig(this.componentName).subscribe(configs => {
        if (configs.length > 0) {
          this.metaData = configs[0].config;
        }
      })
    }
    this.getTabData(this.page);
    this.dataShare.setStickyHeaderTitle({ 'page': 'revenueRecon', 'title': this.title });
  }

  updateParams(value) {
    if (value && this.params) {
      this.dimensions = null;
      this.dimensionFilters = [];
      if (this.params?.['report_parameters']?.['dimension_filters']) {
        let dimension_filter = this.params['report_parameters']['dimension_filters'][0]['filters'] = [];
        Object.entries(value).forEach(([key, val]: any) => {
          if (key && val) {
            if (key == 'date_range') {
              this.params['report_parameters']['date_range']['start_date'] = val;
              this.params['report_parameters']['date_range']['end_date'] = format(endOfMonth(new Date(val)), "yyyy-MM-dd");
              dimension_filter.push({ field: 'date_range', value: val });
            } else {
              let dimension = { include: true, operator_string: "in" };
              dimension['field'] = key;
              dimension['value'] = val;
              dimension_filter.push(dimension);
            }
          }
        });
        setTimeout(() => { this.dimensions = this.params; }, 200);
        this.dimensionFilters = dimension_filter;
      }
    }
  }

  filterSearchTextData(event: any) {
    let filter = {}
    filter = {...this.formFilters};
    this.formFilters = filter;
  }

  getTabData(page_name) {
    let start_date = format(startOfMonth(new Date()), "yyyy-MM-dd");
    let end_date = format(endOfMonth(new Date()), "yyyy-MM-dd");
    this.service.getTabConfiguration(page_name).subscribe((result: any) => {
      if (Array.isArray(result) && result.length > 0 && result[0].meta) {
        this.limit = result[0].meta.hasOwnProperty('limit') ? result[0].meta['limit'] : 10;
        if (result[0].meta.hasOwnProperty('params')) {
          let params = result[0].meta['params'];
          params['report_parameters']['date_range']['start_date'] = start_date;
          params['report_parameters']['date_range']['end_date'] = end_date;
          this.params = params;
          this.dimensions = params
        }
        if (result[0].meta.hasOwnProperty('filterKeys')) {
          this.filterKeys = result[0].meta['filterKeys'];
        }
      }
      this.tabConfig = result;
    });
  }
}
