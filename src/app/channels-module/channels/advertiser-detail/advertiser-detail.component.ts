import { Component, OnInit, Output, EventEmitter, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Router, Route, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';

@Component({
  selector: 'app-advertiser-detail',
  templateUrl: './advertiser-detail.component.html',
  styleUrls: ['./advertiser-detail.component.scss'],
  animations: [titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation]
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
  filters = {};
  tagEnd = 3;
  tagCount;
  expand = false;
  @ViewChild('title', { static: false }) title: ElementRef;
  advertiserLoaded = false;
  revenueLoaded = false;
  summaryLoaded = false;

  constructor(private route: ActivatedRoute, private service: ApiService,
    private dataShare: DataShareService, private changeDetector : ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService, private router: Router) {
     }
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
      if(this.advertiser.tags) {
        this.tagCount = this.advertiser.tags.length;
      }
      if (!this.advertiser.logoImage) {
        this.advertiser['background_color'] = this.dataShare.getRandomColor();
      }
      Object.entries(data).map(entry => {
        let key = entry[0];
        const value = entry[1];
        if (key === 'advertiserType' || key === 'vertical' || key === 'salesPerson') {
          if (value) {
            if (key === 'advertiserType') {
              this.advertiserMetaData.push({ 'name': key.split(/(?=[A-Z])/).join(' '), 'value': value['name'] ? value['name'].charAt(0) + value['name'].slice(1, value['name'].length).toLowerCase() : value['user'] ? value['user'].username : '' });
            } else {
              this.advertiserMetaData.push({ 'name': key.split(/(?=[A-Z])/).join(' '), 'value': value['name'] ? value['name'] : value['user'] ? value['user'].username : '' });
            }
            this.count++;
          } else {
            this.advertiserMetaData.push({ 'name': key.split(/(?=[A-Z])/).join(' '), 'value': '' });
            this.count++;
          }
        }
        this.end = this.count > 3 ? 5 : 2;
      });
      this.advertiserLoaded = true;
      this.changeDetector.detectChanges();
      if(this.advertiser) {
        this.dataShare.setStickyHeaderTitle({'page':'channel','data':this.advertiser, 'name':'Advertiser'});
        this.breadcrumbService.addBreadcrumb({type: 'Advertiser Detail', label: this.advertiser.name, url: this.router.url });
      }
    },
    error => {this.advertiserMetaData = [];}
    );
  }

  getAdvertiserRevenueData() {
    this.service.getChannelsAdvertiserDetailById(this.id).subscribe(result => {
      this.revenueData = result;
      this.revenueLoaded = true;
    });
  }
  
  getAdvertiserSummary() {
    this.filters['status'] = 'Live,Completed,Paused';
    this.filters['lead__advertiser'] = this.id;
    this.service.getCampaignSummary(this.filters).subscribe(result => {
      this.advertiserSummaryData = result;
      this.summaryLoaded = true;
    });
  }

  toggleView(event) {
    this.expandTableView = event;
  }

  expandView() {
    this.expand = !this.expand;
  }
}