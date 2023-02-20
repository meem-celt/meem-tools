import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { NavigationStart, Router } from '@angular/router';
import { MixpanelService } from '../../../_services/mixpanel.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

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
  isLeadStatus = false;
  appObjectState = false;
  widgetStatus : any;
  result: any;
  drilldownOptions = [
    { label: 'Direct', value: 'direct' },
    { label: 'Indirect', value: 'programmatic' }
  ]
  showGlobalFilter = false;
  selectedDrilldown = this.drilldownOptions[0];
  objectState: any;
  isActive = false;
  status: any;

  constructor(private dataShare: DataShareService,private router: Router, private pageConfig: PageComponentActionsService,
    private utilService: UtilsService, private mixpanelService: MixpanelService, private cdr: ChangeDetectorRef) { 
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
      this.isActive = false;
      this.pageDetailsLoaded = false;
      this.result = result;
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
      if(this.pageDetails.data && this.pageDetails.data.object_state){
        this.getTitleState(this.pageDetails.data.object_state);
      }
    }
    this.showGlobalFilter = false;
    this.pageConfig.getButtonConfig('globalFilter').subscribe(result => {
      if (result && result.length > 0) {
        let config = result.reverse().filter(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == this.pageDetails.title)));
        if (config && config.length > 0) {
          this.showGlobalFilter = true;
        }
      }
    });
    setTimeout(() => {
      let element = <HTMLInputElement>(document.getElementById('topHeader'));
      let title = <HTMLInputElement>(document.getElementById('topHeaderTitle'));
      if (element) {
        let width = (element.clientWidth - (title?.clientWidth ?? 200) - 85) + 'px';
        document.documentElement.style.setProperty('--topHeader', width);
        this.cdr.detectChanges();
      } else {
        document.documentElement.style.setProperty('--topHeader', '950px');
        this.cdr.detectChanges();
      }
    }, 250);
    this.cdr.detectChanges();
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

  getTitleState(ObjectState) {
    let state = ObjectState.find(ele => ele.name === 'Live' || ele.name === 'Paused' || ele.name === 'Completed');
    if (state) {
      this.appObjectState = false;
      return this.getCapitalized(state.name);
    } else {
      let appState = ObjectState.find(ele => ele.state_type__name === "Lead State" || ele.state_type__name === "Lead State/Approvals");
      if (appState) {
        this.widgetStatus = this.result.widgetStatus;
        this.appObjectState = true;
        return false;
      } else {
        this.appObjectState = false;
        return false;
      }
    }
  }

  getCapitalized(str) {
    return this.utilService.getStrWithoutUnderscores(str);
  }
}
