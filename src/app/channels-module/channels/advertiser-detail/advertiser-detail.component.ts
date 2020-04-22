import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { Router, Route, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { TabHeadingDirective } from 'ngx-bootstrap/tabs/public_api';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';

@Component({
  selector: 'app-advertiser-detail',
  templateUrl: './advertiser-detail.component.html',
  styleUrls: ['./advertiser-detail.component.scss']
})
export class AdvertiserDetailComponent implements OnInit {
  id: string;
  advertiser;
  advertiserMetaData = {};

  constructor(private route: ActivatedRoute, private service: ApiService) { }
    ngOnInit() {
      this.route.params.subscribe(params => {
        this.id = params['id'];
      });
      this.getAdvertiser();
    }
  
    getAdvertiser() {
      this.service.getChannelsAdvertiser().subscribe(data => {
        data.result.forEach(result => {
          if (result.id === parseInt(this.id)) {
            this.advertiser = result;
          }
        });
      });
      this.service.getChannelsAdverstiserMetaDataById(this.id).subscribe(data =>{
        console.log(data)
           this.advertiserMetaData['advertiserType'] = data.advertiserType;
           this.advertiserMetaData['vertical'] = data.vertical;
           this.advertiserMetaData['salesPerson'] = data.salesPerson;
      }); 
    }
}

