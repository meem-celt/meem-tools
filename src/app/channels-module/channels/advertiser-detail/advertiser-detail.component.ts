import { Component, OnInit, Output, EventEmitter, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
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
  advertiserSummaryData;
  page = DatatableConfig.ADVERTISER;
  expandTableView = false;
  feild = 'advertiser__id';
  revenueData;
  expandRevenue: boolean = false;
  end = 2;
  count = 0;
  @ViewChild('title', { static: false }) title: ElementRef;

  constructor(private route: ActivatedRoute, private service: ApiService,
    private dataShare: DataShareService, private changeDetector : ChangeDetectorRef) { }
  ngOnInit() {
    this.route.params.subscribe(params => {
      this.id = params['id'];
    });
    this.getAdvertiser();
    this.getAdvertiserRevenueData();
    this.getAdvertiserSummary();
    document.documentElement.style.setProperty('--cards-columns-count', '3');
    this.dataShare.toggleEditPencilTopHeaderState(true);
  }

  getAdvertiser() {
    this.service.getChannelsAdverstiserMetaDataById(this.id).subscribe(data => {
      this.advertiser = data;
      this.changeDetector.detectChanges();
      if(this.advertiser) {
        this.dataShare.setStickyHeaderTitle({'ellipsesText': this.title.nativeElement.innerText, 'tooltipText' : this.advertiser.name});
      }
      if (!this.advertiser.logoImage) {
        this.advertiser['background_color'] = this.dataShare.getRandomColor();
      }
      Object.entries(data).map(entry => {
        let key = entry[0];
        const value = entry[1];
        if (key === 'advertiserType' || key === 'vertical' || key === 'salesPerson') {
          this.advertiserMetaData.push({ 'name': key.split(/(?=[A-Z])/).join(' '), 'value': value });
          this.count++;
        }
      });
    },
    error => {this.advertiserMetaData = [];}
    );
  }

  getAdvertiserRevenueData() {
    this.service.getChannelsAdvertiserDetailById(this.id).subscribe(result => {
      this.revenueData = result;
    });
  }
  
  getAdvertiserSummary() {
    this.service.getAdvertiserSummary(this.id).subscribe((res: any) => {
      if (res) {
        this.advertiserSummaryData = res.results;
      }
    });
  }

  toggleView(event) {
    this.expandTableView = event;
  }
}

