import { Component } from '@angular/core';
import { MixpanelService } from '../_services/mixpanel.service';
import { Router, NavigationEnd, NavigationStart } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { environment } from 'src/environments/environment';
import { ApiService } from '../_services/api.service';
import { PrefrencesService } from '../_services/preferences.service';
import * as FullStory from '@fullstory/browser';
import { getTime, getDay } from 'date-fns';
declare var userpilotSettings: any;
declare var userpilotInitiatorSDK: any;
declare var hotjar: any;

@Component({
  selector: 'app-analytics',
  templateUrl: './analytics.component.html',
  styleUrls: ['./analytics.component.scss']
})
export class AnalyticsComponent {
  mixPanelProjectToken;
  previousPage = '';
  currentPage = '';
  timeSpentOnPageStart1 = 0;
  timeSpentOnPageStart2 = 0;
  timeSpentOnPageEnd = 0;
  initialLoad = true;
  globalPreferances: any;

  constructor(
    private mixpanelService: MixpanelService,
    private router: Router,
    private dataShare: DataShareService,
    private service: ApiService,
    private preferences: PrefrencesService,
  ) {
    this.initializeMixPanel();

    this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationStart) {
        this.timeSpentOnPageEnd = new Date().getTime();
        if (!event['url'].includes('/login') && !this.mixpanelService.superProperties && sessionStorage.getItem('userProfileDetails')) {
          this.mixpanelService.addSuperProperties();
          this.getSessionData();
        }
      }
      if (event instanceof NavigationEnd) {
        this.timeSpentOnPageStart2 = this.timeSpentOnPageStart1;
        this.timeSpentOnPageStart1 = new Date().getTime();

        if (event['url'].includes('/login') || event['urlAfterRedirects'].includes('/login')) {
          this.pageLoadedEvent("Login");
          this.initialLoad = true;
        }else{
          if (this.initialLoad) {
            this.initialLoad = false;
            this.preferences.getPreferences().subscribe(preferences => {
              if (preferences) {
                this.service.getUserProfileDetails().subscribe(users => {
                  this.fullStoryUser(preferences, users);
                  this.userPilot(preferences, users);
                });
                this.loadHotjar(preferences);
              }
            });
            userpilotInitiatorSDK.reload();
          }
        }
      }
    });

    this.dataShare.getStickyHeaderTitle().subscribe(result => {
      if (result['title']) {
        this.pageLoadedEvent(result['title']);
      } else if (result['name']) {
        this.pageLoadedEvent(result['name']);
      } else if (result['data']) {
        let url = this.router.url;
        if (url.includes('leadDetail') || url.includes('lineItemDetail') || url.includes('goalDetail')) {
          let name = '';
  
          if (url.includes('leadDetail')) {
            name = 'Lead';
          } else if (url.includes('lineItemDetail')) {
            name = 'LineItem';
          } else {
            name = 'Goal';
          }

          let obj = {
            'Entity': name,
            'ID': result['id'],
            'Name': result['data']['name'],
            'LoadTime': this.timeSpentOnPageStart1 - this.timeSpentOnPageEnd,
          };
          this.pageLoadedEvent(name + 'Detail');
          this.mixpanelService.detailPageLoad('DetailPageLoad', obj);
        }
      }
    });
  }

  initializeMixPanel() {
    // this.preferences.getPreferences().subscribe(result => {
      // this.mixPanelProjectToken = result[result.findIndex(x => x['name'] === "mixPanelProjectToken")]['value'];
      // this.mixpanelService.mixPanelEnabled = result[result.findIndex(x => x['name'] === "mixPanelEnabled")]['value'];
      this.mixPanelProjectToken = environment.mixpanelToken;
      this.mixpanelService.mixPanelEnabled = true;
      this.mixpanelService.initializeMixPanel(this.mixPanelProjectToken);
    // });
  }
  
  pageLoadedEvent(currentPage: string) {
    this.previousPage = this.currentPage;
    this.currentPage = currentPage;
    let timeSpentOnPage = this.timeSpentOnPageStart2 == 0 ? 0 : (this.timeSpentOnPageEnd - this.timeSpentOnPageStart2);
    this.mixpanelService.pageLoaded(this.previousPage, this.currentPage, timeSpentOnPage);
    this.setSessionData();
  }

  setSessionData() {
    let obj = {
      previousPage: this.previousPage,
      currentPage: this.currentPage,
      timeSpentOnPageStart1: this.timeSpentOnPageStart1,
      timeSpentOnPageStart2: this.timeSpentOnPageStart2,
      timeSpentOnPageEnd: this.timeSpentOnPageEnd
    };

    sessionStorage.setItem('mixpanelAnalytics', JSON.stringify(obj));
  }

  getSessionData() {
    let obj;
    obj = JSON.parse(sessionStorage.getItem('mixpanelAnalytics'));

    this.previousPage = obj.previousPage;
    this.currentPage = obj.currentPage;
    this.timeSpentOnPageStart1 = obj.timeSpentOnPageStart1;
    this.timeSpentOnPageStart2 = obj.timeSpentOnPageStart2;
    this.timeSpentOnPageEnd = obj.timeSpentOnPageEnd;
  }

  fullStoryUser(preferences,users) {
    if (preferences) {
      const fullStoryKey = preferences[preferences.findIndex(x => x['name'] === "fullStoryKey")]['value'];
      const fullStoryEnabled = preferences[preferences.findIndex(x => x['name'] === "fullStoryEnabled")]['value'];
      if (fullStoryEnabled && fullStoryKey && users) {
          FullStory.init({ orgId: fullStoryKey });
          FullStory.identify(users.email, {
            displayName: users.username,
            email: users.email,
            lastLogin: users.last_login,
            dayOfWeek: getDay(new Date(users.last_login)),
            timeOfDay: getTime(new Date(users.last_login))
          });
      }
    }
  }

  userPilot(preferences, users) {
    if (preferences && users) {
      const userPiloKey = preferences[preferences.findIndex(x => x['name'] === "userPilotKey")]['value'];
      const UserPilotEnabled = preferences[preferences.findIndex(x => x['name'] === "userPilotEnabled")]['value'];
      if (userPiloKey && UserPilotEnabled) {
        userpilotSettings = { token: userPiloKey };
        userpilotInitiatorSDK.init();
        userpilotInitiatorSDK.identify(users.id, { name: users.first_name, email: users.email, created_at: users.last_login });
      } else {
        userpilotSettings = { token: undefined };
      }
    }
  }
    
  loadHotjar(preferences) {
    if (preferences) {
      const hotjarId = preferences[preferences.findIndex(x => x['name'] === "hotjarId")]['value'];
      const hotjarEnabled = preferences[preferences.findIndex(x => x['name'] === "hotjarEnabled")]['value'];
      const hotjarSV = preferences[preferences.findIndex(x => x['name'] === "hotjarSV")]['value'];
      if (hotjarId && hotjarEnabled && hotjarSV) {
        hotjar(hotjarId, hotjarSV);
      }
    }
  }
}
