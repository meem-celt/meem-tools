import { Component, NgZone, OnInit, ChangeDetectorRef } from '@angular/core';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { GridStack } from 'gridstack';
import 'gridstack/dist/h5/gridstack-dd-native';
import { Subscription } from 'rxjs';
import { Utility } from 'src/app/_helper/utils';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  host: {
    class: 'd-flex container-fluid dashwrap'
  }
})
export class DashboardComponent implements OnInit {
  title = 'Dashboard';
  gridstackRef: any;
  serializedData = [];
  newSerializedData = [];
  expanded = [{ id: -1, x_axis: 0, y_axis: 0, width: 0, height: 0 }];
  initialLoad = false;
  options = {
    cellHeight: '108',
    animate: false
  };
  routeSubscription: Subscription;
  globalFilterSubscription: Subscription;
  globalFilter: any;
  globalFilterChanged = 0;

  constructor(private route: ActivatedRoute,
    private breadcrumbService: BreadcrumbService,
    private service: ApiService,
    private router: Router,
    private dataShare: DataShareService,
    private zone: NgZone,
    private mixpanelService: MixpanelService,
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
      let id = params['id'];

      if (id) {
        this.getDashboard(id);
      }
    });
    document.documentElement.style.setProperty('--backgroundImageHeight', "100%");
    this.dataShare.toggleErrorHandlingVisible(true);
  }
  
  handleExpandDashboardGraph(id: number) {
    var el = document.getElementById("gsid" + id);
    var gridstack = document.getElementsByClassName("grid-stack")[0];

    if (this.expanded[0]["id"] == -1) {
      this.expanded[0]["id"] = id;
      this.expanded[0]["x_axis"] = parseInt(el.getAttribute("gs-x"));
      this.expanded[0]["y_axis"] = parseInt(el.getAttribute("gs-y"));
      this.expanded[0]["width"] = parseInt(el.getAttribute("gs-w"));
      this.expanded[0]["height"] = parseInt(el.getAttribute("gs-h"));

      el.setAttribute("gs-x", "0");
      el.setAttribute("gs-y", "0");
      el.setAttribute("gs-w", "12");
      el.setAttribute("gs-h", "7");

      gridstack['style'].height = "756px";
    } else {
      el.setAttribute("gs-x", this.expanded[0]["x_axis"].toString());
      el.setAttribute("gs-y", this.expanded[0]["y_axis"].toString());
      el.setAttribute("gs-w", this.expanded[0]["width"].toString());
      el.setAttribute("gs-h", this.expanded[0]["height"].toString());

      this.expanded = [{ id: -1, x_axis: 0, y_axis: 0, width: 0, height: 0 }];
      
      gridstack['style'].height = (parseInt(gridstack.getAttribute("gs-current-row")) * 108) + "px";
    }

    setTimeout(() => {
      window.scroll({ top: 0, left: 0, behavior: 'smooth' });
    }, 50);
    this.cdr.detectChanges();
  }

  getDashboard(id: string) {
    this.service.getDashboard('fields=display_name,cards&id=' + id).subscribe((result: any) => {
      if (result && result.length === 1) {
        this.globalFilter = null;
        this.globalFilterChanged++;
        this.title = result[0]['display_name'];
        this.dataShare.setStickyHeaderTitle({ 'page': 'dashboard', 'title': this.title });
        this.breadcrumbService.addBreadcrumb({ type: 'Dashboard', label: this.title, url: this.router.url });
        if (this.gridstackRef) {
          this.gridstackRef.destroy(false);
          this.initialLoad = false;
        }
        this.serializedData = result[0]['cards'];
        this.newSerializedData = result[0]['cards'];
        for (let i = 0; i < this.serializedData.length; i++) {
          if (this.serializedData[i]['chart_type_name'] != 'Custom') {
            this.mixpanelService.customDashboard(this.title, this.serializedData[i]['title']);
          }
        }
        
        setTimeout(() => {
          this.zone.runOutsideAngular(() => this.gridstackRef = GridStack.init(this.options));
          this.initialLoad = true;
        }, 250);
      }
    });
  }

  ngOnDestroy() {
    const tooltip = document.getElementsByClassName("chartist-tooltip db-tooltip");
    for (let i = 0; i < tooltip.length; i++) {
      tooltip[i].remove();
    }
    this.globalFilterSubscription.unsubscribe();
    this.routeSubscription.unsubscribe();
    this.dataShare.toggleErrorHandlingVisible(false);
  }
}
