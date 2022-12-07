import { Component, OnDestroy, OnInit } from '@angular/core';
import { endOfMonth, format, startOfMonth } from 'date-fns/esm';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'revenue-recon-wrapper',
  templateUrl: './revenue-recon-wrapper.component.html',
  styleUrls: ['./revenue-recon-wrapper.component.scss']
})
export class RevenueReconWrapperComponent implements OnInit, OnDestroy {
  title = "Revenue Recon";
  page = "revenueRecon";
  dashboardName = "RevenueRecon";
  limit: any;
  params: any;
  tabConfig: any;
  metaData: any;
  filterKeys = [];
  data: any;
  prevFilters: any;
  formFilters: any;
  dataTableId: number;
  internalFilter: boolean = false;
  initialLoad = false;
  dashboardCards: any[] = [];
  dashboardFilterSubscription: Subscription;
  dashboardFilters: any;
  dashboardFilterChanged = 0;
  gridstackRef: any;
  options = {
    cellHeight: '108',
    animate: false
  };

  constructor(private dataShare: DataShareService, private service: ApiService) { }

  ngOnInit(): void {
    this.getDashboardConfig();
    this.dashboardFilterSubscription = this.dataShare.getGlobalFilter().subscribe(filters => {
      this.setDashboardFilters(filters);
      this.internalFilter = false;
      let filter = {};
      if (Object.keys(filters).length > 0) {
        this.initialLoad = true;
        Object.entries(filters).forEach(([key, value]: any) => {
          if (key == 'month' && this.params['report_parameters'].hasOwnProperty('date_range')) {
            this.updateParams(value);
          } else if (!value) {
            delete filters[key];
          } else {
            this.filterKeys.find(ele => {
              if (ele.key == key) {
                if(Array.isArray(value)) {
                  filter[key + '__in'] = []
                  value.forEach(elem => {
                    filter[key + '__in'].push(elem[ele.filter])
                  })
                } else {
                  filter[key] = value[ele.filter];
                }
              }
            });
          }
        });
      }
      this.formFilters = Object.assign({},filter);
    });

    this.getTabData(this.page);
    this.dataShare.setStickyHeaderTitle({ 'page': 'revenueRecon', 'title': this.title });
  }

  updateParams(value) {
    this.params['report_parameters']['date_range']['start_date'] = value;
    this.params['report_parameters']['date_range']['end_date'] = format(endOfMonth(new Date(value)), "yyyy-MM-dd");
  }

  setDashboardFilters(param) {
    const filters = Object.assign({}, param);
    if(filters['month']) {
      filters['MonthRange'] = format(startOfMonth(new Date(filters['month'])), 'yyyy-MM-dd') 
                                + ',' + format(endOfMonth(new Date(filters['month'])), 'yyyy-MM-dd')
      delete filters['month']
    }
    this.dashboardFilters = filters;
    this.dashboardFilterChanged++;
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

  getDashboardConfig() {
    this.service.getDashboard('fields=id,display_name,cards&name='+ this.dashboardName).subscribe((result: any) => {
      if (result && result.length > 0) {
        this.dashboardCards = result[0]?.cards;
        this.setGridStack();
      }
    });
  }

  setGridStack() {
    setTimeout(() => {
      // this.zone.runOutsideAngular(() => this.gridstackRef = GridStack.init(this.options));
      this.initialLoad = true;
    }, 250);
  }

  ngOnDestroy(): void {
    this.dashboardFilterSubscription.unsubscribe();
  }
}
