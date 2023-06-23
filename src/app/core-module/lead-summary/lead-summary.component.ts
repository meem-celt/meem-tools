import { Component, ChangeDetectorRef, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CompactType, GridType, GridsterComponent, GridsterConfig, GridsterItem } from 'angular-gridster2';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
  selector: 'app-lead-summary',
  templateUrl: './lead-summary.component.html',
  styleUrls: ['./lead-summary.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class LeadSummaryComponent implements OnInit {
  @ViewChild(GridsterComponent) gridster: GridsterComponent;
  page: string;
  title = 'Lead List & Summary';
  serializedData = [];
  newSerializedData = [];
  expanded = false;
  hide = false;
  loaded = false;
  dashboard: Array<GridsterItem>;
  options: GridsterConfig = {
    maxCols: 8,
    minCols: 8,
    gridType: GridType.VerticalFixed,
    compactType: CompactType.CompactUpAndLeft,
    fixedRowHeight: 150,
    setGridSize: true,
    margin: 20
  };
  
  constructor(private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private service: ApiService) { }

  ngOnInit(): void {
    this.page = DatatableConfig.LEAD_SUMMARY;
    this.setTitle();
    this.getDashboard('LeadSummary');
  }

  setTitle() {
    this.service.getConfiguration('type=ClientNameConvention').subscribe({ next: result => {
      let clientNameConventions = result?.[0]?.config;
      if (clientNameConventions && Array.isArray(clientNameConventions)) {
        const index = clientNameConventions.findIndex(el => el.identifier.toLowerCase() === this.title.toLowerCase());
        if (index >= 0) {
          this.title = clientNameConventions[index]['value'].toString();
        }
      }
      this.dataShare.setPermission('admin');
    }, complete: () => {
      this.dataShare.setStickyHeaderTitle({ 'page': 'leadSummary', 'title': this.title });
      this.breadcrumbService.addBreadcrumb({ type: 'Lead Summary', label: this.title, url: this.router.url });
      this.cdr.detectChanges();
    }});
  }

  getDashboard(name: string) {
    this.service.getConfiguration('type=Dashboard').subscribe({ next: result => {
      let dashboard = result.find(dash => dash.name == name);
      if (dashboard?.config?.cards) {
        this.service.getConfiguration('type=Card&name__in=' + dashboard.config.cards.map((cardThrough: any) => cardThrough?.card ?? '').join(',')).subscribe(cards => {
          cards = cards.map(card => {
            return { ...card.config, ...dashboard.config.cards.find((cardThrough: any) => cardThrough?.card == card.name) };
          });
          this.serializedData = [...cards];
          this.newSerializedData = [...cards];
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
        this.loaded = true;
        this.cdr.detectChanges();
      }
    }, error: error => {
      this.loaded = true;
      this.cdr.detectChanges();
    }});
  }

  handleExpandDashboardGraph(index: number) {
    if (this.expanded) {
      this.newSerializedData = [...this.serializedData];
      this.dashboard = this.serializedData.map(card => {
        return {
          x: card.x_axis,
          y: card.y_axis,
          cols: card.width ?? 1,
          rows: card.height ?? 1
        };
      });
    } else {
      this.newSerializedData = [{...this.serializedData[index], expanded: true}];
      this.dashboard = [{
        x: 0,
        y: 0,
        cols: 8,
        rows: 2
      }];
    }

    setTimeout(() => {
      this.gridster.updateGrid();
    }, 2000);

    this.expanded = !this.expanded;
    setTimeout(() => {
      window.scroll({ top: 0, left: 0, behavior: 'smooth' });
    }, 50);
  }
}
