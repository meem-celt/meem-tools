import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CompactType, GridsterConfig, GridsterItem, GridType } from 'angular-gridster2';
import { endOfMonth, format, startOfMonth } from 'date-fns/esm';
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

  constructor(private dataShare: DataShareService, private service: ApiService, private cdr: ChangeDetectorRef,
    private router: Router) { }

  ngOnInit(): void {
    this.globalFilterSubscription = this.dataShare.getGlobalFilter().subscribe(filters => {
      const params = Object.assign({}, filters);
      if (params['month']) {
        params['time'] = { label: 'Month' };
        params['MonthRange'] = format(startOfMonth(new Date(params['month'])), 'yyyy-MM-dd') + ',' + format(endOfMonth(new Date(params['month'])), 'yyyy-MM-dd');
        delete params['month'];
        Object.entries(params).forEach(([key, value]: any) => {
          if ((!value || (Array.isArray(value) && !value.length)) && (!this.globalFilter?.[key] || (Array.isArray(this.globalFilter?.[key]) && !this.globalFilter?.[key]?.length))) {
            delete params[key];
          }
        });
        this.globalFilter = Object.assign({}, params);
        this.cdr.detectChanges();
      }
    });
    this.getDashboardConfig();
    this.dataShare.setStickyHeaderTitle({ 'page': 'revenueRecon', 'title': 'Revenue Recon' });
  }

  getDashboardConfig() {
    this.service.getConfiguration('type=Dashboard').subscribe({ next: result => {
      let dashboard = result.find(dash => dash.name == 'RevenueRecon');
      if (dashboard?.config?.cards) {
        this.service.getConfiguration('type=Card&name__in=' + dashboard.config.cards.map((cardThrough: any) => cardThrough?.card ?? '').join(',')).subscribe(cards => {
          cards = cards.map(card => {
            return { ...card.config, ...dashboard.config.cards.find((cardThrough: any) => cardThrough?.card == card.name) };
          });
          this.serializedData = [...cards];
          this.dashboard = this.serializedData.map(card => {
            return {
              x: card.x_axis,
              y: card.y_axis,
              cols: card.width ?? 1,
              rows: card.height ?? 1
            };
          });
          this.cdr.detectChanges();
        });
      } else {
        this.router.navigateByUrl('systems/pageNotFound', { replaceUrl: true });
      }
    }, error: error => {
      this.router.navigateByUrl('systems/pageNotFound', { replaceUrl: true });
    }});
  }

  ngOnDestroy(): void {
    if (this.globalFilterSubscription) {
      this.globalFilterSubscription.unsubscribe();
    }
  }
}
