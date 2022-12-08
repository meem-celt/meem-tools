import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CompactType, GridsterConfig, GridsterItem, GridType } from 'angular-gridster2';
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
  limit: any;
  params: any;
  tabConfig: any;
  filterKeys = [];
  formFilters: any;
  globalFilterSubscription: Subscription;
  globalFilter: any;
  globalFilterChanged = 0;
  serializedData = [];
  dashboard: Array<GridsterItem>;
  options: GridsterConfig = {
    maxCols: 3,
    gridType: GridType.VerticalFixed,
    compactType: CompactType.CompactUpAndLeft,
    fixedRowHeight: 130,
    setGridSize: true,
    margin: 20
  };

  constructor(private dataShare: DataShareService, private service: ApiService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.globalFilterSubscription = this.dataShare.getGlobalFilter().subscribe(filters => {
      this.setglobalFilter(filters);
      let filter = {};
      if (Object.keys(filters).length > 0) {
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
    this.getDashboardConfig();
    this.getTabData('revenueRecon');
    this.dataShare.setStickyHeaderTitle({ 'page': 'revenueRecon', 'title': 'Revenue Recon' });
  }

  updateParams(value) {
    this.params['report_parameters']['date_range']['start_date'] = value;
    this.params['report_parameters']['date_range']['end_date'] = format(endOfMonth(new Date(value)), 'yyyy-MM-dd');
  }

  setglobalFilter(param) {
    const filters = Object.assign({}, param);
    if(filters['month']) {
      filters['MonthRange'] = format(startOfMonth(new Date(filters['month'])), 'yyyy-MM-dd') 
                                + ',' + format(endOfMonth(new Date(filters['month'])), 'yyyy-MM-dd')
      delete filters['month']
    }
    this.globalFilter = filters;
    this.globalFilterChanged++;
  }

  filterSearchTextData(event: any) {
    let filter = {}
    filter = {...this.formFilters};
    this.formFilters = filter;
  }

  getTabData(page_name) {
    let start_date = format(startOfMonth(new Date()), 'yyyy-MM-dd');
    let end_date = format(endOfMonth(new Date()), 'yyyy-MM-dd');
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
      this.cdr.detectChanges();
    });
  }

  getDashboardConfig() {
    this.service.getDashboard('fields=id,display_name,cards&name=RevenueRecon').subscribe((result: any) => {
      if (result?.length) {
        this.serializedData = result[0]['cards'];
        this.dashboard = this.serializedData.map(card => {
          return {
            x: card.x_axis / 3,
            y: card.y_axis / 2,
            cols: card.width / 3,
            rows: card.height / 2
          };
        });
        this.cdr.detectChanges();
      }
    });
  }

  ngOnDestroy(): void {
    this.globalFilterSubscription.unsubscribe();
  }
}
