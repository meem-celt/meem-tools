import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { GridStack } from 'gridstack';
import 'gridstack/dist/h5/gridstack-dd-native';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class DashboardComponent implements OnInit, AfterViewInit {
  @ViewChild('Component_1') Component_1;
  @ViewChild('Component_2') Component_2;
  @ViewChild('Component_3') Component_3;
  @ViewChild('Component_4') Component_4;
  @ViewChild('Component_5') Component_5;
  @ViewChild('Component_6') Component_6;
  @ViewChild('Component_7') Component_7;
  @ViewChild('Component_8') Component_8;
  @ViewChild('Component_9') Component_9;
  @ViewChild('Component_10') Component_10;
  @ViewChild('Component_11') Component_11;
  @ViewChild('Component_12') Component_12;
  expand: boolean = false;
  expandedComponent = '';
  title = 'Dashboard';
  isProgrammatic = false;
  serializedData = [];
  newSerializedData = [];
  expanded = [{ card_name: '', x: 0, y: 0, width: 0, height: 0 }];

  constructor(
    private breadcrumbService: BreadcrumbService,
    private service: ApiService,
    private router: Router,
    private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService,
  ) {
  }

  handleExpandDashboardGraph(card_name) {
    var el = document.getElementById("gsid" + card_name);

    if (this.expanded[0]["i"] == -1) {
      var maxHeight = this.newSerializedData.reduce((max, val) => (((max["y"] + max["height"]) > (val["y"] + val["height"])) ? max : val));
      
      this.expanded[0]["card_name"] = card_name;
      this.expanded[0]["x"] = parseInt(el.getAttribute("gs-x"));
      this.expanded[0]["y"] = parseInt(el.getAttribute("gs-y"));
      this.expanded[0]["width"] = parseInt(el.getAttribute("gs-w"));
      this.expanded[0]["height"] = parseInt(el.getAttribute("gs-h"));

      // el.setAttribute("draggable", "false");
      el.setAttribute("gs-x", "0");
      el.setAttribute("gs-y", "0");
      el.setAttribute("gs-w", "12");
      el.setAttribute("gs-h", (maxHeight["y"] + maxHeight["height"]).toString());
    } else {
      // el.setAttribute("draggable", "true");
      el.setAttribute("gs-x", this.expanded[0]["x"].toString());
      el.setAttribute("gs-y", this.expanded[0]["y"].toString());
      el.setAttribute("gs-w", this.expanded[0]["width"].toString());
      el.setAttribute("gs-h", this.expanded[0]["height"].toString());

      this.expanded = [{ card_name: '', x: 0, y: 0, width: 0, height: 0 }];
    }
  }

  ngOnInit() {
    this.pageConfig.getPageComponentActions().subscribe(result => {
      const isProgrammatic = result.findIndex(el => el.name === 'programmaticDashboard');
      if(isProgrammatic > -1) {
        this.isProgrammatic = true;
      }
    });
    this.service.getDashboard().toPromise().then((result) => {
      this.serializedData = result['results']['cards'];
      this.newSerializedData = result['results']['cards'];
    });
    document.documentElement.style.setProperty('--backgroundImageHeight', "0px");
    document.getElementsByTagName('body')[0].style.backgroundColor = '#1a1c2a';
    document.getElementById('footer-text').classList.remove('d-color');
    document.getElementById('footer-text').classList.add('l-color');
    this.dataShare.setStickyHeaderTitle({ 'page': 'dashboard', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({ type: 'Dashboard', label: this.title, url: this.router.url });
    this.dataShare.toggleErrorHandlingVisible(true);
  }

  ngAfterViewInit() {
    let options = {
      cellHeight: '108'
    };
  
    setTimeout(() => {
      GridStack.init(options);
    }, 100);
  }

  drag() {
    for (var i = 0; i < this.newSerializedData.length; i++) {
      var el = document.getElementById("gsid" + i);

      this.newSerializedData[i]["x"] = parseInt(el.getAttribute("gs-x"));
      this.newSerializedData[i]["y"] = parseInt(el.getAttribute("gs-y"));
    }
  }

  getTemplate(component: string) {
    switch (component) {
      case 'Component_1':
        return this.Component_1;
      case 'Component_2':
        return this.Component_2;
      case 'Component_3':
        return this.Component_3;
      case 'Component_4':
        return this.Component_4;
      case 'Component_5':
        return this.Component_5;
      case 'Component_6':
        return this.Component_6;
      case 'Component_7':
        return this.Component_7;
      case 'Component_8':
        return this.Component_8;
      case 'Component_9':
        return this.Component_9;
      case 'Component_10':
        return this.Component_10;
      case 'Component_11':
        return this.Component_11;
      case 'Component_12':
        return this.Component_12;
    }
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
