import { Component, OnInit } from '@angular/core';
import { endOfMonth, format, startOfMonth } from 'date-fns';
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
  widgetFilters: {};
  formFilters: any;
  dataTableId: number;
  internalFilter: boolean = false;
  initialLoad = false;

  constructor(private dataShare: DataShareService, private service: ApiService) { }

  ngOnInit(): void {
    this.dataShare.getGlobalFilter().subscribe(filters => {
      this.internalFilter = false;
      let filter = {};
      if (Object.keys(filters).length > 0) {
        this.initialLoad = true;
        Object.entries(filters).forEach(([key, value]: any) => {
          if (key == 'month' && this.params['report_parameters'].hasOwnProperty('date_range')) {
            this.updateParams(value);
            this.widgetFilters[key] = value;
          } else if (!value) {
            delete filters[key];
          } else {
            this.filterKeys.find(ele => {
              if (ele.key == key) {
                filter[ele['filterKey']] = value.map(val => val[ele.filter]).join(',');
              }
            });
          }
        });
      }
      this.formFilters = Object.assign({}, filter);
      this.widgetFilters = { ...this.widgetFilters, ...this.formFilters };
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
    this.params['report_parameters']['date_range']['start_date'] = value;
    this.params['report_parameters']['date_range']['end_date'] = format(endOfMonth(new Date(value)), "yyyy-MM-dd");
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
        }
        if (result[0].meta.hasOwnProperty('filterKeys')) {
          this.filterKeys = result[0].meta['filterKeys'];
        }
      }
      this.tabConfig = result;
    });
  }
}
