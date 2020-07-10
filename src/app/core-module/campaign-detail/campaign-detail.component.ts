import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
  selector: 'app-campaign-detail',
  templateUrl: './campaign-detail.component.html',
  styleUrls: ['./campaign-detail.component.scss']
})
export class CampaignDetailComponent {
  id: number;
  data: any;
  expandTableView = false;
  end = 3;
  expand = false;
  metaData: any;
  page = DatatableConfig.CAMPAIGN_DETAIL;
  expandMetaData = false;
  expandDeliveryStatus = false;

  constructor(private route: ActivatedRoute,
    private service: ApiService) {
      this.route.params.subscribe(params => {
        this.id = params['id'];
        this.getBaseData();
        this.getMetaData();
      });
    }
  
  getBaseData() {
    let params = {};
    params['fields'] = 'id,name,adServer,object_state,lead,campaignOptions';
    params['depth'] = 2;
    this.service.getCampaign(this.id.toString() + '/', params).subscribe(result => {
      this.data = result;
    });
  }

  getMetaData() {
    const url = this.id.toString().concat('/get_meta/');
    this.service.getCampaign(url).subscribe(result => {
      this.metaData = result;
    });
  }
}
