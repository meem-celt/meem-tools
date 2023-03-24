import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CompactType, GridsterConfig, GridsterItem, GridType } from 'angular-gridster2';
import { endOfMonth, format, startOfMonth } from 'date-fns/esm';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'revenue-recon',
  templateUrl: './revenue-recon.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RevenueReconComponent implements OnInit, OnDestroy {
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
      const params = Object.assign({}, filters);
      if (params['month']) {
        params['MonthRange'] = format(startOfMonth(new Date(params['month'])), 'yyyy-MM-dd') + ',' + format(endOfMonth(new Date(params['month'])), 'yyyy-MM-dd');
        delete params['month'];
        Object.entries(params).forEach(([key, value]: any) => {
          if ((!value || (Array.isArray(value) && !value.length)) && (!this.globalFilter?.[key] || (Array.isArray(this.globalFilter?.[key]) && !this.globalFilter?.[key]?.length))) {
            delete params[key];
          }
        });
        this.globalFilter = params;
        this.globalFilterChanged++;
      }
      this.cdr.detectChanges();
    });
    this.getDashboardConfig();
    this.dataShare.setStickyHeaderTitle({ 'page': 'revenueRecon', 'title': 'Revenue Recon' });
  }

  getDashboardConfig() {
    this.service.getBaseURL('cosmetix/dashboard/?fields=id,display_name,cards&noPagination=true&name=RevenueRecon').subscribe((result: any) => {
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
      }
      this.cdr.detectChanges();
    });
  }

  ngOnDestroy(): void {
    if (this.globalFilterSubscription) {
      this.globalFilterSubscription.unsubscribe();
    }
  }
}
