import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-tickets',
  templateUrl: './tickets.component.html',
  styleUrls: ['./tickets.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class TicketsComponent implements OnInit {
  page = DatatableConfig.TICKETS;
  title = 'Tickets';

  constructor(
    private dataShare: DataShareService, 
    private router: Router,
    private service: ApiService,
    private breadcrumbService: BreadcrumbService
  ) { }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'settings', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({type: 'Settings', label: this.title, url: this.router.url });
    document.getElementsByTagName('body')[0].style.background = 'linear-gradient(180deg, #1a1c2a 40%, #dfdfe6 40%)';
    document.documentElement.style.setProperty('--backgroundImageHeight', "50%");
  }


}
