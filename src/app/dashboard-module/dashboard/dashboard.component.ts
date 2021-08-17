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
  serializedData = [
    { x_axis: 0, y_axis: 0, width: 6, height: 4, card_name: '1' },
    { x_axis: 6, y_axis: 0, width: 3, height: 2, card_name: '2' },
    { x_axis: 9, y_axis: 0, width: 3, height: 2, card_name: '3' },
    { x_axis: 6, y_axis: 2, width: 6, height: 2, card_name: '4' },
    { x_axis: 0, y_axis: 4, width: 6, height: 4, card_name: '5' },
    { x_axis: 6, y_axis: 4, width: 3, height: 2, card_name: '6' },
    { x_axis: 9, y_axis: 4, width: 3, height: 4, card_name: '7' },
    { x_axis: 6, y_axis: 6, width: 3, height: 2, card_name: '8' },
    // { x_axis: 0, y_axis: 8, width: 3, height: 4, card_name: '9' },
    // { x_axis: 3, y_axis: 8, width: 3, height: 4, card_name: '10' },
    // { x_axis: 6, y_axis: 8, width: 3, height: 4, card_name: '11' },
    // { x_axis: 9, y_axis: 8, width: 3, height: 4, card_name: '12' }
  ];
  newSerializedData = [
    { x_axis: 0, y_axis: 0, width: 6, height: 4, card_name: '1' },
    { x_axis: 6, y_axis: 0, width: 3, height: 2, card_name: '2' },
    { x_axis: 9, y_axis: 0, width: 3, height: 2, card_name: '3' },
    { x_axis: 6, y_axis: 2, width: 6, height: 2, card_name: '4' },
    { x_axis: 0, y_axis: 4, width: 6, height: 4, card_name: '5' },
    { x_axis: 6, y_axis: 4, width: 3, height: 2, card_name: '6' },
    { x_axis: 9, y_axis: 4, width: 3, height: 4, card_name: '7' },
    { x_axis: 6, y_axis: 6, width: 3, height: 2, card_name: '8' },
    // { x_axis: 0, y_axis: 8, width: 3, height: 4, card_name: '9' },
    // { x_axis: 3, y_axis: 8, width: 3, height: 4, card_name: '10' },
    // { x_axis: 6, y_axis: 8, width: 3, height: 4, card_name: '11' },
    // { x_axis: 9, y_axis: 8, width: 3, height: 4, card_name: '12' }
  ];
  expanded = [{ card_name: '', x_axis: 0, y_axis: 0, width: 0, height: 0 }];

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

    if (this.expanded[0]["card_name"] == '') {
      var maxHeight = this.newSerializedData.reduce((max, val) => (((max["y_axis"] + max["height"]) > (val["y_axis"] + val["height"])) ? max : val));
      
      this.expanded[0]["card_name"] = card_name;
      this.expanded[0]["x_axis"] = parseInt(el.getAttribute("gs-x"));
      this.expanded[0]["y_axis"] = parseInt(el.getAttribute("gs-y"));
      this.expanded[0]["width"] = parseInt(el.getAttribute("gs-w"));
      this.expanded[0]["height"] = parseInt(el.getAttribute("gs-h"));

      // el.setAttribute("draggable", "false");
      el.setAttribute("gs-x", "0");
      el.setAttribute("gs-y", "0");
      el.setAttribute("gs-w", "12");
      el.setAttribute("gs-h", (maxHeight["y_axis"] + maxHeight["height"]).toString());
    } else {
      // el.setAttribute("draggable", "true");
      el.setAttribute("gs-x", this.expanded[0]["x_axis"].toString());
      el.setAttribute("gs-y", this.expanded[0]["y_axis"].toString());
      el.setAttribute("gs-w", this.expanded[0]["width"].toString());
      el.setAttribute("gs-h", this.expanded[0]["height"].toString());

      this.expanded = [{ card_name: '', x_axis: 0, y_axis: 0, width: 0, height: 0 }];
    }
  }

  ngOnInit() {
    // this.pageConfig.getPageComponentActions().subscribe(result => {
    //   const isProgrammatic = result.findIndex(el => el.name === 'programmaticDashboard');
    //   if(isProgrammatic > -1) {
    //     this.isProgrammatic = true;
    //   }
    // });
    // this.service.getDashboard().toPromise().then((result) => {
    //   this.serializedData = result['results']['cards'];
    //   this.newSerializedData = result['results']['cards'];
    // });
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
      var el = document.getElementById("gsid" + this.newSerializedData[i]['card_name']);

      this.newSerializedData[i]["x_axis"] = parseInt(el.getAttribute("gs-x"));
      this.newSerializedData[i]["y_axis"] = parseInt(el.getAttribute("gs-y"));
    }
  }

  getTemplate(component: string) {
    switch (component) {
      case '1':
        return this.Component_1;
      case '2':
        return this.Component_2;
      case '3':
        return this.Component_3;
      case '4':
        return this.Component_4;
      case '5':
        return this.Component_5;
      case '6':
        return this.Component_6;
      case '7':
        return this.Component_7;
      case '8':
        return this.Component_8;
      case '9':
        return this.Component_9;
      case '10':
        return this.Component_10;
      case '11':
        return this.Component_11;
      case '12':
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
