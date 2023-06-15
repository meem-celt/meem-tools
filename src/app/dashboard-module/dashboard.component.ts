import { Component, OnInit, ChangeDetectorRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CompactType, GridsterConfig, GridsterItem, GridType, GridsterComponent }  from 'angular-gridster2';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { ApiService } from 'src/app/_services/api.service';
import { UserService } from 'src/app/_services/user.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'd-flex flex-column container-fluid dashwrap'
  }
})
export class DashboardComponent implements OnInit {
  @ViewChild(GridsterComponent) gridster: GridsterComponent;
  serializedData = [];
  newSerializedData = [];
  expanded = false;
  options: GridsterConfig = {
    maxCols: 4,
    minCols: 4,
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
  config: string;
  apiData: any;
  apply = false;

  constructor(private route: ActivatedRoute,
    private breadcrumbService: BreadcrumbService,
    private router: Router,
    private dataShare: DataShareService,
    private utilService: UtilsService,
    private service: ApiService,
    public cdr: ChangeDetectorRef,
    private userService: UserService
  ) { }

  ngOnInit(): void {
    this.globalFilterSubscription = this.dataShare.getGlobalFilter().subscribe(result => {
      if (result && Object.keys(result).length) {
        Object.keys(result).forEach(key => {
          if (result[key] === undefined || result[key] === null) {
            delete result[key];
          }
        });
      }
      if (result && (result.hasOwnProperty('DayRange') || result.hasOwnProperty('MonthRange') || result.hasOwnProperty('YearRange')) && !Utility.deepEqual(this.globalFilter, result)) {
        this.globalFilter = Object.assign({}, result);
        this.cdr.detectChanges();
      }
      if (result == null) {
        this.dashboard = [];
        this.globalFilter = null;
        this.expanded = false;
        setTimeout(() => {
          this.newSerializedData = [...this.serializedData];
          this.dashboard = this.serializedData.map(card => {
            return {
              x: card.x_axis,
              y: card.y_axis,
              cols: card.width ?? 1,
              rows: card.height ?? 1
            };
          });
          this.cdr.detectChanges();
        }, 250);
      }
    });
    this.routeSubscription = this.route.params.subscribe(params => {
      this.apply = false;
      let name = params['id'];

      if (name) {
        name = name.replaceAll('-', ' ');
        this.globalFilter = null;
        this.dataShare.setStickyHeaderTitle({ 'page': 'dashboard', 'title': name });
        this.breadcrumbService.addBreadcrumb({ type: 'Dashboard', label: name, url: this.router.url });
        this.getDashboard(name);
      } else {
        if (this.userService.userProfileDetails?.is_superuser) {
          this.apply = true;
        } else {
          this.router.navigateByUrl('systems/pageNotFound', { replaceUrl: true });
        }
      }
    });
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
        cols: 4,
        rows: 4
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
        this.router.navigateByUrl('systems/pageNotFound', { replaceUrl: true });
      }
    }, error: error => {
      this.router.navigateByUrl('systems/pageNotFound', { replaceUrl: true });
    }});
  }

  applyDashboard() {
    try {
      this.apiData = JSON.parse(this.config);
    } catch (e) {
      this.utilService.setToast('Invalid JSON');
      return false;
    }
    if (Array.isArray(this.apiData)) {
      this.serializedData = [...this.apiData];
      this.newSerializedData = [...this.apiData];
    } else {
      let newData = { x_axis: 0, y_axis: 0, ...this.apiData };
      this.serializedData = [{...newData}];
      this.newSerializedData = [{...newData}];
    }
    this.dashboard = this.serializedData.map(card => {
      return {
        x: card.x_axis,
        y: card.y_axis,
        cols: card.width ?? 1,
        rows: card.height ?? 1
      };
    });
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
