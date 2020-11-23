import { Component, OnInit } from '@angular/core';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';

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
  title = 'Dashboard';

  constructor(
    private breadcrumbService: BreadcrumbService,
    private router: Router,
    private dataShare: DataShareService
    ) {
    this.dataShare.setStickyHeaderTitle(this.title);
    this.dataShare.getToggleSticky().subscribe(result => {
      this.sticky = result;
    });
  }

  handleExpandDashboardGraph(event) {
    this.expand = event.expand;
    this.expandedComponent = event.component;
  }

  ngOnInit() {
    document.documentElement.style.setProperty('--backgroundImageHeight', "0px");
    document.getElementsByTagName('body')[0].style.backgroundColor = '#1a1c2a';
    document.getElementById('footer-text').classList.remove('d-color');
    document.getElementById('footer-text').classList.add('l-color');
    this.dataShare.setStickyHeaderTitle({ 'ellipsesText': this.title, 'tooltipText': this.title });
    this.breadcrumbService.addBreadcrumb({type: 'Dashboard', label: this.title, url: this.router.url });
  }

  ngOnDestroy() {
    const tooltip = document.getElementsByClassName("chartist-tooltip db-tooltip");
    for (let i = 0; i < tooltip.length; i++) {
      tooltip[i].remove();
    }
    document.getElementsByTagName('body')[0].style.backgroundColor = '#dfdfe6';
    document.getElementById('footer-text').classList.remove('l-color');
    document.getElementById('footer-text').classList.add('d-color');
  }
}
