import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CompactType, GridsterConfig, GridsterItem, GridType }  from 'angular-gridster2';
import { Utility } from 'src/app/_helper/utils';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-dashboard-new',
  templateUrl: './dashboard-new.component.html',
  host: {
    class: 'd-flex flex-column container-fluid dashwrap'
  }
})
export class DashboardNewComponent implements OnInit {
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
  recheck = 0;
  config: string;
  apiData: any;

  constructor(private route: ActivatedRoute,
    private breadcrumbService: BreadcrumbService,
    private router: Router,
    private dataShare: DataShareService,
    private utilService: UtilsService,
    private service: ApiService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.globalFilterSubscription = this.dataShare.getGlobalFilter().subscribe(result => {
      if (result && !Utility.deepEqual(this.globalFilter, result)) {
        this.globalFilter = Object.assign({}, result);
      }
    });
    // this.routeSubscription = this.route.params.subscribe(params => {
    //   let id = params['id'];

    //   if (id) {
    //     this.getDashboard(id);
    //   }
    // });
    document.documentElement.style.setProperty('--backgroundImageHeight', "100%");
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
        rows: 4
      }];
      this.newSerializedData = [{...this.serializedData[index]}];
    }

    this.expanded = !this.expanded;
    setTimeout(() => {
      this.recheck = this.recheck + 1;
      window.scroll({ top: 0, left: 0, behavior: 'smooth' });
      this.cdr.detectChanges();
    }, 50);
  }

  // getDashboard(id: string) {
  //   this.service.getDashboard('fields=display_name,cards&id=' + id).subscribe((result: any) => {
  //     if (result && result.length === 1) {
  //       this.globalFilter = null;
  //       this.globalFilterChanged++;
  //       let title = result[0]['display_name'];
  //       this.dataShare.setStickyHeaderTitle({ 'page': 'dashboard', 'title': title });
  //       this.breadcrumbService.addBreadcrumb({ type: 'Dashboard', label: title, url: this.router.url });
  //       this.serializedData = result[0]['cards'];
  //       this.newSerializedData = result[0]['cards'];
  //       this.dashboard = this.serializedData.map(card => {
  //         return {
  //           x: card.x_axis / 3,
  //           y: card.y_axis / 2,
  //           cols: card.width / 3,
  //           rows: card.height / 2
  //         };
  //       });
  //     }
  //   });
  // }

  applyDashboard() {
    try {
      this.apiData = JSON.parse(this.config);
    } catch (e) {
      this.utilService.setToast('Invalid JSON', 'error');
      return false;
    }
    let title = this.apiData['display_name'];
    this.dataShare.setStickyHeaderTitle({ 'page': 'dashboard', 'title': title });
    this.breadcrumbService.addBreadcrumb({ type: 'Dashboard', label: title, url: this.router.url });
    this.apiData = JSON.parse(this.config);
    this.serializedData = this.apiData['cards'];
    this.newSerializedData = this.apiData['cards'];
    this.dashboard = this.serializedData.map(card => {
      return {
        x: card.x_axis,
        y: card.y_axis,
        cols: card.width,
        rows: card.height
      };
    });
    this.globalFilter = null;
  }

  ngOnDestroy() {
    if (this.globalFilterSubscription) {
      this.globalFilterSubscription.unsubscribe();
    }
    if (this.routeSubscription) {
      this.routeSubscription.unsubscribe();
    }
  }
}
