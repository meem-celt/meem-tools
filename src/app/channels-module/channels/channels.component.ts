import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { ClientNameConventionPipe } from 'src/app/shared-module/_pipes/clientNameConvention/client-name-convention.pipe';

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
  loader = false;

  constructor(private dataShare: DataShareService,
    private api: ApiService,
    private breadcrumbService: BreadcrumbService, 
    private router: Router,
    private utilsService: UtilsService, 
    private cdr: ChangeDetectorRef,
    private clientNameConvention: ClientNameConventionPipe) {            
  }

  ngOnInit(): void {
    this.dataShare.setPermission('admin');
    this.clientNameConvention.transform(this.title).then((value: string) => this.title = value);
    this.dataShare.setStickyHeaderTitle({ 'page': 'allChannel', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({type: 'Channels', label: this.title, url: this.router.url });
    this.getAdvertiser();
    this.getBrand();
    if (!this.utilsService.isPageComponentActions('removeAgency')) {
      this.getAgency();
      this.loader = true
    }   
  }

  getAdvertiser() {
    this.api.getChannelsAdvertiser().subscribe(result => {
      result.result.forEach(element => {
        element['logo'] = element && element['advertiser__logoImage'] ? element['advertiser__logoImage'] : '';
      });
      this.advertisers = result;
      this.cdr.detectChanges();
    });
  }

  getBrand() {
    this.api.getChannelsBrand().subscribe(result => {
      if (result.result) {
        result.result = this.setNameLogoKey('brand', result.result);
      } 
      this.brands = result;
      this.cdr.detectChanges();
    });
  }

  getAgency() {
    this.api.getChannelsAgency().subscribe(result => {
      if (result.result) {
        result.result = this.setNameLogoKey('agency', result.result);
      }
      this.agency = result;
      this.cdr.detectChanges();
    });
  }

  setNameLogoKey(type: string, data: any) {
    let namekey = type.concat('__name');
    let logoKey = type.concat('__logoImage');
    let idKey = type.concat('__id');
    data.forEach(res => {
      res['name'] =  res[namekey];
      res['logo'] =  res[logoKey] ? res[logoKey] : '';
      res['id'] =  res[idKey] ? res[idKey] : '';
    });
    return data;
  }

  toggleView(event: boolean) {
    this.expandDatatable = event;
  }
}
