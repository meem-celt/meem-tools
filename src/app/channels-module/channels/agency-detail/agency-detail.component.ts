import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation } from '../../../shared-module/_shared-utility/dataLoadingAnimations';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
@Component({
  selector: 'app-agency-detail',
  templateUrl: './agency-detail.component.html',
  styleUrls: ['./agency-detail.component.scss'],
  animations: [titleLoadingAnimation,topHalfLoadingAnimation,bottomHalfLoadingAnimation]
})
export class AgencyDetailComponent implements OnInit {
  id: string;
  agency;
  agencyMetaData = [];
  agencySummaryData;
  page = DatatableConfig.AGENCY;
  expandTableView = false;
  end = 5;
  count = 0;
  feild = 'agency__id';
  revenueData;
  expandRevenue: boolean = false;
  filters = {};
  tagEnd = 3;
  tagCount;
  expand = false;
  @ViewChild('title', { static: false }) title: ElementRef;
  agencyLoaded = false;
  revenueLoaded = false;
  summaryLoaded = false;
  sticky = false;

 
  constructor(private route: ActivatedRoute, private service: ApiService,
    private dataShare: DataShareService, private changeDetector : ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService, private router: Router) {
      this.dataShare.getToggleSticky().subscribe(result => {
        this.sticky = result;
      });
     }
  ngOnInit() {
    this.dataShare.setStickyHeaderTitle("AGENCY");
    this.route.params.subscribe(params => {
      this.id = params['id'];
    });
    this.getAgency();
    this.getAgencyRevenueData();
    this.getAgencySummary();
    document.documentElement.style.setProperty('--cards-columns-count', '3');
    this.dataShare.toggleEditPencilTopHeaderState(true);
  }

  getAgency() {
    this.service.getChannelsAgencyMetaDataById(this.id).subscribe(data => {
      this.agency = data;
      if(this.agency.tags) {
        this.tagCount = this.agency.tags.length;
      }
      if (!this.agency.logoImage) {
        this.agency['background_color'] = this.dataShare.getRandomColor();
      }
      Object.entries(data).map(entry => {
        let key = entry[0];
        const value = entry[1];
        if (key === 'masterAgency' || key === 'salesPerson') {
          if(value) {
            if (value['name']) {
              this.agencyMetaData.push({ 'name': key.split(/(?=[A-Z])/).join(' '), 'value': value['name'] });
              this.count++;
            } else if (value['user'] && value['user'].username) {
              this.agencyMetaData.push({ 'name': key.split(/(?=[A-Z])/).join(' '), 'value': value['user'].username });
              this.count++;
            }
          }
        }
        this.end = this.count > 3 ? 5 : 2;
      });
      this.agencyLoaded = true;
      this.changeDetector.detectChanges();
      if(this.agency) {
        this.dataShare.setStickyHeaderTitle({'ellipsesText': this.title.nativeElement.innerText, 'tooltipText' : this.agency.name});
        this.breadcrumbService.addBreadcrumb({type: 'Agency Detail', label: this.agency.name, url: this.router.url });
      }
    },
    error => {this.agencyMetaData = [];}
    );
  }

  getAgencyRevenueData() {
    this.service.getChannelsAgencyDetailById(this.id).subscribe(result => {
      this.revenueData = result;
      this.revenueLoaded = true;
    });
  }

  getAgencySummary() {
    this.filters['status'] = 'Live,Completed,Paused';
    this.filters['lead__agency'] = this.id;
    this.service.getCampaignSummary(this.filters).subscribe(result => {
      this.agencySummaryData = result;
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