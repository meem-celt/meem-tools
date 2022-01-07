import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-simulation',
  templateUrl: './simulation.component.html',
  styleUrls: ['./simulation.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class SimulationComponent implements OnInit {
  title = 'Simulation';
  datatableFilterParams = {};
  page = DatatableConfig.REVENUE_DRILLDOWN; 
  constructor(private dataShare: DataShareService,
    private router: Router, 
    private breadcrumbService: BreadcrumbService) { }

  ngOnInit(): void {
    console.log("adchdbnkjk")
    this.dataShare.setStickyHeaderTitle({ 'page': 'simulation', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({ type: this.title, label: this.title, url: this.router.url });
    document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%,#181A27,#181A27)';
  }

}
