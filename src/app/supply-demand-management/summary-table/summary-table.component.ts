import { ChangeDetectorRef, Component } from '@angular/core';
import { CompactType, GridsterConfig, GridsterItem, GridType } from 'angular-gridster2';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-summary-table',
  templateUrl: './summary-table.component.html',
  styleUrls: ['./summary-table.component.scss']
})
export class SummaryTableComponent {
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

  constructor(private dataShare: DataShareService,
    private service: ApiService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.globalFilterSubscription = this.dataShare.getGlobalFilter().subscribe(filters => {
      console.log(filters)
      if (this.globalFilter && Object.keys(this.globalFilter).length > 0 && this.globalFilter.hasOwnProperty('MonthRange')) {
        const params = Object.assign({}, filters, { 'MonthRange': this.globalFilter['MonthRange'] });
        this.globalFilter = params;
      }
      this.globalFilterChanged++;
      this.cdr.detectChanges();
    });
    this.getDashboardConfig();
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
        this.cdr.detectChanges();
      }
    });
  }
}
