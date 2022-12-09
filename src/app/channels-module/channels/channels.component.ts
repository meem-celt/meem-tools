import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';

@Component({
  selector: 'app-channels',
  templateUrl: './channels.component.html',
  styleUrls: ['./channels.component.scss'],
  host: {
    class:'d-flex container-fluid'
  }
})
export class ChannelsComponent implements OnInit {
  title = 'Channels';
  page = DatatableConfig.CHANNELS;
  expandDatatable = false;
  advertisers: any;
  agency: any;
  brands: any;
  advertiserLoaded = false;
  brandLoaded = false;
  agencyLoaded = false;

  constructor(private dataShare: DataShareService, private api: ApiService, private cdr: ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService, private router: Router) { }

  ngOnInit(): void {
    this.dataShare.setPermission('admin');
    this.dataShare.setStickyHeaderTitle({ 'page': 'allChannel', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({type: 'Channels', label: this.title, url: this.router.url });
    this.getAdvertiser();
    this.getBrand();
    this.getAgency();
  }

  getAdvertiser() {
    this.api.getChannelsAdvertiser().subscribe(result => {
      this.advertisers = result;
      this.advertiserLoaded = true;
      this.advertisers.result.forEach(element => {
        element['logo'] = element && element['advertiser__logoImage'] ? element['advertiser__logoImage'] : '';
      });
      this.cdr.detectChanges();
    });
  }

  getBrand() {
    this.api.getChannelsBrand().subscribe(result => {
      this.brands = result;
      if(this.brands.result) {
        this.setNameLogoKey('brand',this.brands.result);
      } 
      this.brandLoaded = true;
      this.cdr.detectChanges();
    });
  }

  getAgency() {
    this.api.getChannelsAgency().subscribe(result => {
      this.agency = result;
      if(this.agency.result) {
        this.setNameLogoKey('agency',this.agency.result);
      }
      this.agencyLoaded = true;
      this.cdr.detectChanges();
    });
  }

  setNameLogoKey(channelsType,data) {
    let namekey = channelsType.concat('__name');
    let logoKey = channelsType.concat('__logoImage');
    let idKey = channelsType.concat('__id');
     data.forEach(res => {
      res['name'] =  res[namekey];
      res['logo'] =  res[logoKey] ? res[logoKey] : '';
      res['id'] =  res[idKey] ? res[idKey] : '';
    });
  }

  toggleView(event: boolean) {
    this.expandDatatable = event;
  }
}
