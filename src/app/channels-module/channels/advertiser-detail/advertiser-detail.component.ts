import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { Router, Route, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-advertiser-detail',
  templateUrl: './advertiser-detail.component.html',
  styleUrls: ['./advertiser-detail.component.scss']
})
export class AdvertiserDetailComponent implements OnInit {
  id: string;
  advertiser;
  advertiserMetaData = [];
  page = DatatableConfig.ADVERTISER;
  hide = false;
  expandTableView = false;

  constructor(private route: ActivatedRoute, private service: ApiService, private dataShare: DataShareService) { }
  ngOnInit() {
    this.dataShare.setStickyHeaderTitle("ADVERTISER");
    this.route.params.subscribe(params => {
      this.id = params['id'];
    });
    this.getAdvertiser();
    document.documentElement.style.setProperty('--cards-columns-count', '3');
    this.dataShare.toggleEditPencilTopHeaderState(true);
  }

  getAdvertiser() {
    this.service.getChannelsAdverstiserMetaDataById(this.id).subscribe(data => {
      this.advertiser = data;
      if (!this.advertiser.logoImage) {
        this.advertiser['background_color'] = this.dataShare.getRandomColor();
      }
      Object.entries(data).map(entry => {
        let key = entry[0];
        const value = entry[1];
        if (key === 'advertiserType' || key === 'vertical' || key === 'salesPerson') {
          this.advertiserMetaData.push({ 'name': key.split(/(?=[A-Z])/).join(' '), 'value': value })
        }
      });
    });
  }

  toggleView(event) {
    this.expandTableView = event;
  }
}

