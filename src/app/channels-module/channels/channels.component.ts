import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-channels',
  templateUrl: './channels.component.html',
  styleUrls: ['./channels.component.scss'],
  host: {
    class:'d-flex container-fluid'
  }
})
export class ChannelsComponent {
  title = 'Channels';
  sticky = false;
  page = DatatableConfig.CHANNELS;
  expandDatatable = false;

  advertisers: any;
  agency: any;
  brands: any;
  advertiserLoaded = false;
  brandLoaded = false;
  agencyLoaded = false;

  constructor(private dataShare: DataShareService,
    private api: ApiService,private breadcrumbService: BreadcrumbService, private router: Router) {
    this.dataShare.setStickyHeaderTitle({ 'ellipsesText': this.title, 'tooltipText': this.title });
    this.breadcrumbService.addBreadcrumb({type: 'Channels', label: this.title, url: this.router.url });
    this.dataShare.getToggleSticky().subscribe(result => {
      this.sticky = result;
    });
    this.getAdvertiser();
    this.getBrand();
    this.getAgency();
  }

  toggleView(event) {
    this.expandDatatable = event;
  }

  getAdvertiser() {
    this.api.getChannelsAdvertiser().subscribe(result => {
      this.advertisers = result;
      this.advertiserLoaded = true;
    });
  }

  getBrand() {
    this.api.getChannelsBrand().subscribe(result => {
      this.brands = result;
      this.brandLoaded = true;
    });
  }

  getAgency() {
    this.api.getChannelsAgency().subscribe(result => {
      this.agency = result;
      this.agencyLoaded = true;
    });
  }



}
