import { Component, Input } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { NavigationStart, Router } from '@angular/router';
import { MixpanelService } from '../../_services/mixpanel.service';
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
  includeChannelLoader = ['advertiser', 'brand', 'agency'];
  includeStatusRoutes = ['leadDetail'];
  channelLoader = false;
  isLeadStatus = false

  // Options for Revenue Drilldown Dropdown 
  drilldownOptions = [
    { label: 'Direct', value: 'direct' },
    { label: 'Indirect', value: 'programmatic' }
  ]

  selectedDrilldown = this.drilldownOptions[0];
  objectState: any;
  isActive = false;
  status: any;

  constructor(private dataShare: DataShareService,private router: Router,
    private utilService: UtilsService, private mixpanelService: MixpanelService) { 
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
      if (result['data'] && result['data']['object_state']) {
        this.objectState = result['data']['object_state'];
        this.objectState.forEach(element => {
          if (element.key == "live" || element.key == 'active') {
            this.isActive = true;
            this.status = element.name;
          }
        });
      }
      setTimeout(() => {
        this.setPageDetailsData(result);
      }, 500);
    });
  }

  setPageDetailsData(data) {
    this.pageDetails = data;
    if (this.pageDetails.page || this.pageDetails.title) {
      this.pageDetailsLoaded = true;
    }
  }

  changeDrilldown(event) {
    this.selectedDrilldown = event;
    this.dataShare.setDrilldown(event);
    this.mixpanelService.toggleButtonSelected(event.label);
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
