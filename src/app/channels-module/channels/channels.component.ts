import { Component } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { Router } from '@angular/router';
import { MixpanelService } from '../../_services/mixpanel.service';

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
  page = DatatableConfig.CHANNELS;
  expandDatatable = false;

  advertisers: any;
  agency: any;
  brands: any;
  advertiserLoaded = false;
  brandLoaded = false;
  agencyLoaded = false;

  createOpened = false;
  activePaneKey: string;

  // Mixpanel
  startTime: number;
  endTime: number;

  constructor(private dataShare: DataShareService, private mixpanelService: MixpanelService,
    private api: ApiService,private breadcrumbService: BreadcrumbService, private router: Router) {
    this.dataShare.setStickyHeaderTitle({ 'page': 'allChannel', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({type: 'Channels', label: this.title, url: this.router.url });
    this.getAdvertiser();
    this.getBrand();
    this.getAgency();
    this.createButton();
  }

  createButton() {
    if (this.router.url === '/channels') {
      this.dataShare.getToggleAddState().subscribe(result => {
        if (this.router.url === result['activeURL']) {
          this.createOpened = result['isOpened'];
          this.activePaneKey = result['key'];
        }
      });
    }
  }

  toggleView(event) {
    this.expandDatatable = event;
  }

  getAdvertiser() {
    this.startTime = new Date().getTime();
    this.api.getChannelsAdvertiser().subscribe(result => {
      this.advertisers = result;
      this.advertiserLoaded = true;
      this.advertisers.result.forEach(element => {
        element['logo'] = element && element['advertiser__logoImage'] ? element['advertiser__logoImage'] : '';
      });
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent('Advertisers');
    });
  }

  getBrand() {
    this.startTime = new Date().getTime();
    this.api.getChannelsBrand().subscribe(result => {
      this.brands = result;
      if(this.brands.result) {
        this.setNameLogoKey('brand',this.brands.result);
      } 
      this.brandLoaded = true;
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent('Brands');
    });
  }

  getAgency() {
    this.startTime = new Date().getTime();
    this.api.getChannelsAgency().subscribe(result => {
      this.agency = result;
      if(this.agency.result) {
        this.setNameLogoKey('agency',this.agency.result);
      }
      this.agencyLoaded = true;
      this.endTime = new Date().getTime();
      this.mixpanelWidgetEvent('Agencies');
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

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(name) {
    this.mixpanelService.widgetUpdated(name, false, this.startTime, this.endTime);
  }
}
