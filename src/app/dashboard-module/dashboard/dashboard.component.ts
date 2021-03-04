import { Component, OnInit } from '@angular/core';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { Utility } from '../../_helper/utils';
import { toDate, startOfMonth } from 'date-fns';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class DashboardComponent implements OnInit {
  sticky: boolean = false;
  expand: boolean = false;
  expandedComponent = '';
  summaryData;
  title = 'Dashboard';
  isProgrammatic  = false;
  loaded= false;

   constructor(
    private breadcrumbService: BreadcrumbService,
    private service: ApiService,
    private router: Router,
    private dataShare: DataShareService,
    private pageConfig: PageComponentActionsService,
  ) {
  }

  handleExpandDashboardGraph(event) {
    setTimeout(() => {
      this.expand = event.expand;
      this.expandedComponent = event.component;
    }, 100);
  }

  ngOnInit() {
    this.pageConfig.getPageComponentActions().subscribe(result => {
       const isProgrammatic = result.findIndex(el => el.name === 'programmaticDashboard');
       if(isProgrammatic > -1) {
         this.isProgrammatic = true;
       }
       this.loaded = true;
    }, (error) => {
      this.loaded = true;
    });
    document.documentElement.style.setProperty('--backgroundImageHeight', "0px");
    document.getElementsByTagName('body')[0].style.backgroundColor = '#1a1c2a';
    document.getElementById('footer-text').classList.remove('d-color');
    document.getElementById('footer-text').classList.add('l-color');
    this.dataShare.setStickyHeaderTitle({ 'page': 'dashboard', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({ type: 'Dashboard', label: this.title, url: this.router.url });
    this.dataShare.toggleErrorHandlingVisible(true);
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
