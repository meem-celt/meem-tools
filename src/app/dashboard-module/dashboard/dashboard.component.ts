import { Component, OnInit, ViewChild } from '@angular/core';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { GridStack } from 'gridstack';
import 'gridstack/dist/h5/gridstack-dd-native';
import { UtilsService } from 'src/app/_services/utils.service';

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
  serializedData = [];
  newSerializedData = [];
  expanded = [{ id: -1, x_axis: 0, y_axis: 0, width: 0, height: 0 }];
  initialLoad = false;

  constructor(
    private breadcrumbService: BreadcrumbService,
    private service: ApiService,
    private router: Router,
    private dataShare: DataShareService,
    private utilService: UtilsService
  ) {
  }
  
  handleExpandDashboardGraph(id: number) {
    var el = document.getElementById("gsid" + id);
    var gridstack = document.getElementsByClassName("grid-stack")[0];

    if (this.expanded[0]["id"] == -1) {
      var maxHeight = this.newSerializedData.reduce((max, val) => (((max["y_axis"] + max["height"]) > (val["y_axis"] + val["height"])) ? max : val));
      
      this.expanded[0]["id"] = id;
      this.expanded[0]["x_axis"] = parseInt(el.getAttribute("gs-x"));
      this.expanded[0]["y_axis"] = parseInt(el.getAttribute("gs-y"));
      this.expanded[0]["width"] = parseInt(el.getAttribute("gs-w"));
      this.expanded[0]["height"] = parseInt(el.getAttribute("gs-h"));

      el.setAttribute("gs-x", "0");
      el.setAttribute("gs-y", "0");
      el.setAttribute("gs-w", "12");
      el.setAttribute("gs-h", ((maxHeight["y_axis"] + maxHeight["height"]) < 7 ? (maxHeight["y_axis"] + maxHeight["height"]) : 7).toString());

      gridstack['style'].height = "756px";
    } else {
      el.setAttribute("gs-x", this.expanded[0]["x_axis"].toString());
      el.setAttribute("gs-y", this.expanded[0]["y_axis"].toString());
      el.setAttribute("gs-w", this.expanded[0]["width"].toString());
      el.setAttribute("gs-h", this.expanded[0]["height"].toString());

      this.expanded = [{ id: -1, x_axis: 0, y_axis: 0, width: 0, height: 0 }];
      
      gridstack['style'].height = (parseInt(gridstack.getAttribute("gs-current-row")) * 108) + "px";
    }

    window.scroll({ top: 0, left: 0, behavior: 'smooth' });
  }

  ngOnInit() {
    let id = this.utilService.getIdFroRoute();
    this.service.getDashboard('id=' + id).subscribe((result: any) => {
      if (result && result.length === 1) {
        this.title = result[0]['display_name'];
        this.serializedData = result[0]['cards'];
        this.newSerializedData = result[0]['cards'];
        let options = {
          cellHeight: '108',
          animate: false
        };
        document.documentElement.style.setProperty('--backgroundImageHeight', "0px");
        document.getElementsByTagName('body')[0].style.backgroundColor = '#1a1c2a';
        document.getElementById('footer-text').classList.remove('d-color');
        document.getElementById('footer-text').classList.add('l-color');
        this.dataShare.setStickyHeaderTitle({ 'page': 'dashboard', 'title': this.title });
        this.breadcrumbService.addBreadcrumb({ type: 'Dashboard', label: this.title, url: this.router.url });
        this.dataShare.toggleErrorHandlingVisible(true);
      
        setTimeout(() => {
          GridStack.init(options);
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
    document.getElementsByTagName('body')[0].style.backgroundColor = '#dfdfe6';
    document.getElementById('footer-text').classList.remove('l-color');
    document.getElementById('footer-text').classList.add('d-color');
    this.dataShare.toggleErrorHandlingVisible(false);
  }
}
