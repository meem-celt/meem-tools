import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CompactType, GridsterConfig, GridsterItem, GridType } from 'angular-gridster2';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  host: {
    class: 'd-flex flex-column container-fluid dashwrap'
  }
})
export class DashboardComponent implements OnInit {
  serializedData = [];
  newSerializedData = [];
  expanded = false;
  options: GridsterConfig = {
    maxCols: 4,
    gridType: GridType.VerticalFixed,
    compactType: CompactType.CompactUpAndLeft,
    fixedRowHeight: 196,
    setGridSize: true,
    margin: 20
  };
  dashboard: Array<GridsterItem>;
  routeSubscription: Subscription;
  globalFilterSubscription: Subscription;
  globalFilter: any;
  globalFilterChanged = 0;
  recheck = 0;

  constructor(private route: ActivatedRoute,
    private breadcrumbService: BreadcrumbService,
    private router: Router,
    private dataShare: DataShareService,
    private service: ApiService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.globalFilterSubscription = this.dataShare.getGlobalFilter().subscribe(result => {
      if (result && !Utility.deepEqual(this.globalFilter, result)) {
        this.globalFilter = result;
        this.globalFilterChanged++;
      }
    });
    this.routeSubscription = this.route.params.subscribe(params => {
      let name = params['id'];

      if (name) {
        this.getDashboard(name);
      } else {
        this.router.navigateByUrl('systems/pageNotFound', { replaceUrl: true });
      }
    });
  }

  handleExpandDashboardGraph(index: number) {
    if (this.expanded) {
      this.dashboard = this.serializedData.map(card => {
        return {
          x: card.x_axis / 3,
          y: card.y_axis / 2,
          cols: card.width / 3,
          rows: card.height / 2
        };
      });
      this.newSerializedData = [...this.serializedData];
    } else {
      this.dashboard = [{
        x: 0,
        y: 0,
        cols: 4,
        rows: 7
      }];
      this.newSerializedData = [{...this.serializedData[index]}];
    }

    this.expanded = !this.expanded;
    setTimeout(() => {
      this.recheck++;
      window.scroll({ top: 0, left: 0, behavior: 'smooth' });
      this.cdr.detectChanges();
    }, 50);
  }

  getDashboard(name: string) {
    this.service.getBaseURL('cosmetix/dashboard/?fields=display_name,cards&noPagination=true&name=' + name).subscribe({ next: (result: any) => {
      if (result?.length) {
        this.globalFilter = null;
        this.globalFilterChanged++;
        let title = result[0]['display_name'];
        this.dataShare.setStickyHeaderTitle({ 'page': 'dashboard', 'title': title });
        this.breadcrumbService.addBreadcrumb({ type: 'Dashboard', label: title, url: this.router.url });
        this.serializedData = result[0]['cards'];
        this.newSerializedData = result[0]['cards'];
        this.dashboard = this.serializedData.map(card => {
          return {
            x: card.x_axis / 3,
            y: card.y_axis / 2,
            cols: card.width / 3,
            rows: card.height / 2
          };
        });
        this.cdr.detectChanges();
      } else {
        this.router.navigateByUrl('systems/pageNotFound', { replaceUrl: true });
      }
    }, error: error => {
      this.router.navigateByUrl('systems/pageNotFound', { replaceUrl: true });
    }});
  }

  ngOnDestroy() {
    const tooltip = document.getElementsByClassName("chartist-tooltip db-tooltip");
    for (let i = 0; i < tooltip.length; i++) {
      tooltip[i].remove();
    }
    if (this.globalFilterSubscription) {
      this.globalFilterSubscription.unsubscribe();
    }
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
  }
}
