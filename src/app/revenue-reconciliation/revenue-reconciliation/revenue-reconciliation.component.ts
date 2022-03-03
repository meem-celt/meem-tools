import { Component, OnInit } from '@angular/core';
import { endOfMonth, format, startOfMonth } from 'date-fns';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-revenue-reconciliation',
  templateUrl: './revenue-reconciliation.component.html',
  styleUrls: ['./revenue-reconciliation.component.scss']
})
export class RevenueReconciliationComponent implements OnInit {
  title = "Revenue Recon";
  componentName = "RevenueReconComponent";
  page = "revenueRecon";
  limit: any;
  params: any;
  tabConfig: any;
  componentSub: Subscription;
  dataSubscription: Subscription;
  metaData: any;
  filterKeys = [];
  data: any;
  prevFilters: any;
  filters: any = {};
  dataTableId: number;
  internalFilter: boolean = false;
  constructor(private dataShare: DataShareService,
    private service: ApiService) {
    this.dataShare.getGlobalFilter().subscribe(filters => {
      this.internalFilter = false;
      let filter = {};
      if (Object.keys(filters).length > 0) {
        Object.entries(filters).forEach(([key, value]: any) => {
          if (key == 'month' && this.params['report_parameters'].hasOwnProperty('date_range')) {
            filter[key] = value;
            this.updateParams(value);
          } else if (!value) {
            delete filters[key];
          } else {
            this.filterKeys.find(ele => {
              if (ele.key == key) {
                filter[key] = value[ele.filter];
              }
            });
          }
        });
      }
      this.filters = filter;
    })
  }

  ngOnInit(): void {
    if (this.componentName) {
      this.componentSub = this.service.getComponentConfig(this.componentName).subscribe(configs => {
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

  toggleView(event) {

  }

  filterSearchTextData(event: any) {
    let filter = {}
    filter = {...this.filters};
    console.log(filter)
    this.filters = filter;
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

      this.filters['month'] = start_date
      this.tabConfig = result;
    });
  }

  getFilterData(event: any) {
    let filter = {},enableFilter=false;
    console.log(event);
    if(this.dataTableId == event.id){
      enableFilter = true;
    }
    this.dataTableId = event.id;
    delete event['id'];
    if (Object.keys(event).length > 0) {
      this.internalFilter = true;
      this.prevFilters = this.filters;
      Object.entries(event).forEach(([key, value]) => {
        if (key == 'month') {
          this.updateParams(event['month']);
        } else if (key !== 'search' && key !== 'search_fields') {
          this.filterKeys.find(ele => {
            if (ele.key == key) {
              filter[key] = value[ele.filter];
            }
          });
        }
      })
      this.filters = filter;
    }else{
      if (this.prevFilters && Object.keys(this.prevFilters).length > 0 && enableFilter) {
        this.filters = filter;
        this.prevFilters = {};
      }
    }
  }
}
