import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
@Component({
  selector: 'app-brand-detail',
  templateUrl: './brand-detail.component.html',
  styleUrls: ['./brand-detail.component.scss'],
  animations: [titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation]
})
export class BrandDetailComponent implements OnInit {
  id: string;
  brand;
  brandMetaData = [];
  brandSummaryData;
  page = DatatableConfig.BRAND;
  expandTableView = false;
  end = 5;
  count = 0;
  feild = 'brand__id';
  revenueData;
  expandRevenue: boolean = false;
  filters = {};
  tagEnd = 3;
  tagCount;
  expand = false;
  @ViewChild('title', { static: false }) title: ElementRef;
  brandLoaded = false;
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
    this.getBrand();
    this.getBrandRevenueData();
    this.getBrandSummary();
    document.documentElement.style.setProperty('--cards-columns-count', '3');
    this.dataShare.toggleEditPencilTopHeaderState(true);
  }

  getBrand() {
    this.service.getChannelsBrandMetaDataById(this.id).subscribe(data => {
      this.brand = data;
      if(this.brand.tags) {
        this.tagCount = this.brand.tags.length;
      }
      if (!this.brand.logoImage) {
        this.brand['background_color'] = this.dataShare.getRandomColor();
      }
      Object.entries(data).map(entry => {
        let key = entry[0];
        const value = entry[1];
        if (key === 'advertiser') {
          if (value) {
            this.count++;
            this.brandMetaData.push({ 'name': key.split(/(?=[A-Z])/).join(' '), 'value': value['name'] });
            if (value['salesPerson']) {
              this.brandMetaData.push({ 'name': 'sales Person', 'value': value['salesPerson'].user.username });
              this.count++;
            } else {
              this.brandMetaData.push({ 'name': 'sales Person', 'value': '' });
              this.count++;
            }
          } else {
            this.brandMetaData.push({ 'name': key.split(/(?=[A-Z])/).join(' '), 'value': '' });
            this.count++;
          }
        }
        this.end = this.count > 3 ? 5 : 2;
      }); 
      this.brandLoaded = true;
      this.changeDetector.detectChanges();
      if(this.brand) {
        this.dataShare.setStickyHeaderTitle({'page':'channel','data':this.brand, 'name':'Brand'});
        this.breadcrumbService.addBreadcrumb({type: 'Brand Detail', label: this.brand.name, url: this.router.url });
      }
    },
    error => {this.brandMetaData = [];});
  }

  getBrandRevenueData() {
    this.service.getChannelsBrandDetailById(this.id).subscribe(result => {
      this.revenueData = result;
      this.revenueLoaded = true;
    });
  }

  getBrandSummary() {
    this.filters['status'] = 'Live,Completed,Paused';
    this.filters['lead__brand'] = this.id;
    this.service.getCampaignSummary(this.filters).subscribe(result => {
      this.brandSummaryData = result;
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