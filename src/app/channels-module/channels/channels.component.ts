import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-channels',
  templateUrl: './channels.component.html',
  styleUrls: ['./channels.component.scss'],
  host: {
    class:'container-fluid p-0'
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

  constructor(private dataShare: DataShareService,
    private api: ApiService) {
    this.dataShare.setStickyHeaderTitle(this.title);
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
    });
  }

  getBrand() {
    this.api.getChannelsBrand().subscribe(result => {
      this.brands = result;
    });
  }

  getAgency() {
    this.api.getChannelsAgency().subscribe(result => {
      this.agency = result;
    });
  }



}
