import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CompactType, GridsterConfig, GridsterItem, GridType } from 'angular-gridster2';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UserService } from 'src/app/_services/user.service';
import { ApiService } from 'src/app/_services/api.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-tickets-summary',
  templateUrl: './tickets-summary.component.html',
  host: {
    class: 'd-flex flex-column container-fluid dashwrap'
  }
})
export class TicketsSummaryComponent implements OnInit {
  page = DatatableConfig.TICKETS;
  expandTableView = false;
  globalFilterSubscription: Subscription;
  globalFilter: any;
  serializedData = [];
  dashboard: Array<GridsterItem>;
  options: GridsterConfig = {
    maxCols: 4,
    minCols: 4,
    gridType: GridType.VerticalFixed,
    compactType: CompactType.CompactUpAndLeft,
    fixedRowHeight: 196,
    setGridSize: true,
    margin: 20
  };
  grid = [
    {
      x: 0,
      y: 0,
      cols: 1,
      rows: 1
    },
    {
      x: 1,
      y: 0,
      cols: 2,
      rows: 1
    },
    {
      x: 2,
      y: 0,
      cols: 1,
      rows: 1
    }
  ];

  constructor(
    private dataShare: DataShareService,
    private router: Router,
    private breadcrumbService: BreadcrumbService,
    private service: ApiService, 
    private cdr: ChangeDetectorRef,) { }

  ngOnInit(): void {
    this.globalFilterSubscription = this.dataShare.getGlobalFilter().subscribe(result => {
      let formatData = {};
      if (result && Object.keys(result).length) {
        Object.keys(result).forEach(key => {
          if (result[key] !== undefined && result[key] !== null) {
            if (Array.isArray(result[key])) {
              formatData[key] = result[key].map((value: any) => typeof value == 'object' ? value?.id : value).join(',');
            } else {
              formatData[key] = typeof result[key] == 'object' ? result[key]?.id : result[key];
            }
          }
        });
      }
      if (Object.keys(formatData).length && !Utility.deepEqual(this.globalFilter, formatData)) {
        this.globalFilter = {...formatData};
      }
    });
    this.getDashboardConfig();
    this.dataShare.setStickyHeaderTitle({ 'page': 'tickets', 'title': 'Tickets' });
    this.dataShare.setPermission('admin');
    this.breadcrumbService.addBreadcrumb({ type: 'Tickets', label: 'Tickets', url: this.router.url });
    localStorage.removeItem('ticketId');
  }

  toggleView(event: boolean) {
    this.expandTableView = event;
    this.dataShare.togglDataTableExpanded(event);
  }

  getDashboardConfig() {
    this.service.getConfiguration('type=Dashboard').subscribe({ next: result => {
      let dashboard = result.find(dash => dash.name == 'TicketSummary');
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

}
