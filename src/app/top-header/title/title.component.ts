import { Component, OnInit, Input } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-title',
  templateUrl: './title.component.html',
  styleUrls: ['./title.component.scss']
})
export class TitleComponent {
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

  constructor(private dataShare: DataShareService,private router: Router,
    private utilService: UtilsService) { 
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
  }

  get getLeadDetailPageStatus() {
    let flag: boolean;
    this.includeStatusRoutes.forEach(route => {
      if (this.router.url.includes(route)) {
        flag = true;
      } else {
        flag = false;
      }
    });
    return flag;
  }

  getTitleState(state) {
    if(state.name==='Live'||state.name==='Completed'||state.name==='Paused'||state.name==='Active'){
      return true;
    }else{
      return false;
    }
  }

  getCapitalized(str) {
    return this.utilService.getStrWithoutUnderscores(str);
  }
}
