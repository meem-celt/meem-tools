import { Component, OnInit, Input } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';

@Component({
  selector: 'app-title',
  templateUrl: './title.component.html',
  styleUrls: ['./title.component.scss']
})
export class TitleComponent implements OnInit {
  pageDetailsLoaded = false;
  pageDetails;
  @Input() sticky;
  excludedRoutes = ['campaignDetail'];
  includeChannelLoader = ['advertiser','brand','agency'];
  includeStatusRoutes = ['leadDetail'];
  channelLoader = false;
  isLeadStatus = false

  // Options for Revenue Drilldown Dropdown 
  drilldownOptions = [
    { label: 'Direct', value: 'direct' },
    { label: 'Indirect', value: 'programmatic' }
  ]

  selectedDrilldown = this.drilldownOptions[0];

  constructor(private dataShare: DataShareService,private router: Router,route:ActivatedRoute) { 
    this.setLoaderState();
    router.events.forEach((event) => {
      if (event instanceof NavigationStart) {
        this.pageDetails = {};
        this.pageDetailsLoaded = false;
        this.channelLoader = false;
        this.setLoaderState();
        this.changeDrilldown(this.drilldownOptions[0]);
      }
    });

    this.dataShare.getStickyHeaderTitle().subscribe(result => {
      this.pageDetailsLoaded = false;
      setTimeout(() => {
        this.setPageDetailsData(result);
      },500);
    });
  }

  ngOnInit(): void {}

  setPageDetailsData(data) {
    this.pageDetails = data;
    if(this.pageDetails.page || this.pageDetails.title) {
      this.pageDetailsLoaded = true;
    }
  }

  changeDrilldown(event) {
    this.selectedDrilldown = event;
    this.dataShare.setDrilldown(event);
  }

  setLoaderState() {
    this.includeChannelLoader.forEach(route => {
      if (this.router.url.includes(route)) {
        this.channelLoader = true;
      }
    });

    this.includeStatusRoutes.forEach(route => {
      if (this.router.url.includes(route)) {
        this.isLeadStatus = true;
      }
    });
  }
}
