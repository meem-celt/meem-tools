import { Component, HostListener } from '@angular/core';
import { Router, NavigationEnd, NavigationStart, ActivatedRoute } from '@angular/router';
import * as FullStory from '@fullstory/browser';
import { getTime, getDay } from 'date-fns';
import { BsModalService } from 'ngx-bootstrap/modal';
import { SearchComponent } from './../search/search.component';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { environment } from 'src/environments/environment';
declare var userpilotSettings: any;
declare var userpilotInitiatorSDK: any;
declare var hotjar: any;
declare var hotjarIdentify: any;
@Component({
  selector: 'app-analytics',
  templateUrl: './analytics.component.html',
  styleUrls: ['./analytics.component.scss']
})
export class AnalyticsComponent {
  previousPage = '';
  currentPage = '';
  timeSpentOnPageStart1 = 0;
  timeSpentOnPageStart2 = 0;
  timeSpentOnPageEnd = 0;
  initialLoad = true;
  currentDomain = (window.location.hostname).includes('voiro.com') ? (window.location.hostname).replace('.voiro.com', '') : window.location.hostname;
  cacheResetInterval: any;
  userDetails: any;
  commonSidePaneToggle = false;
  isLoginPage = true;

  constructor(
    private mixpanelService: MixpanelService,
    private router: Router,
    private route: ActivatedRoute,
    private dataShare: DataShareService,
    private service: ApiService,
    private preferences: PrefrencesService,
    private breadcrumbService: BreadcrumbService,
    private errorsHandling : ErrorHandlingService,
    private pageConfig: PageComponentActionsService,
    private modalService: BsModalService
  ) {
    this.mixpanelService.initializeMixPanel();
    this.userDetails = JSON.parse(localStorage.getItem('userProfileDetails'));

    if (localStorage.getItem('/cosmetix/global/')) {
      localStorage.removeItem('/cosmetix/global/');
      this.preferences.getPreferences().subscribe();
    }

    this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationStart) {
        this.timeSpentOnPageEnd = new Date().getTime();
        if (!this.mixpanelService.superProperties) {
          if (localStorage.getItem('userProfileDetails')) {
            this.mixpanelService.addSuperProperties();
          } else if (localStorage.getItem('currentUser')) {
            this.newSuperProperties();
          }
          this.getSessionData();
        }
        if (this.router.navigated) {
          this.errorsHandling.clear();
        }
        if (this.commonSidePaneToggle) {
          this.dataShare.toggleCommonSidePaneState({ 'isOpened': false });
        }
      }
      if (event instanceof NavigationEnd) {
        if (event.id === 1 && event.url === event.urlAfterRedirects) {
          let crumbs = JSON.parse(localStorage.getItem('breadcrumbs'));
          this.breadcrumbService.setArray(crumbs);
        }
        this.timeSpentOnPageStart2 = this.timeSpentOnPageStart1;
        this.timeSpentOnPageStart1 = new Date().getTime();

        if (event['url'].includes('/login') || event['urlAfterRedirects'].includes('/login')) {
          this.pageLoadedEvent("Login");
          this.initialLoad = true;
          this.isLoginPage = true;
        } else {
          this.isLoginPage = false;
          if (environment.cache) {
            if (this.cacheResetInterval) {
              clearInterval(this.cacheResetInterval);
            }
            this.cacheResetCheck();
            this.cacheResetInterval = setInterval(() => {
              this.cacheResetCheck();
            }, 3600000);
          }
          if (this.initialLoad) {
            this.initialLoad = false;
            if (localStorage.getItem('/cosmetix/global/')) {
              localStorage.removeItem('/cosmetix/global/');
            }
            this.pageConfig.getPagePermissions().subscribe();
            this.pageConfig.getPageComponentActions().subscribe();
            this.preferences.getPreferences().subscribe(preferences => {
              if (preferences) {
                this.fullStoryUser(preferences, this.userDetails);
                this.userPilot(preferences, this.userDetails);
                this.loadHotjar(preferences, this.userDetails);
              }
            });
          } else {
            userpilotInitiatorSDK.init();
          }
          userpilotInitiatorSDK.reload();
        }
        let url = this.router.url;
        let title = url;
        if (!title.includes('dashboard')) {
          if (title.split('/').length == 4) {
            let titleArray = title.split('/');
            titleArray.pop();
            title = titleArray.join('/');
          }
          this.pageLoadedEvent(title);
        }
        if (event['url'].includes('/tickets') || event['url'].includes('/revenueDrilldown')) {
          document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%, #181A27, #181A27)';
        } else if (event['url'].includes('/dashboard')) {
          document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%, #1A1C2A, #1A1C2A)';
        } else {
          document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%, #2B2E43, #181A27)';
        }
      }
    });

    this.dataShare.getToggleCommonSidePaneState().subscribe(result => {
      if (result) {
        this.commonSidePaneToggle = result['isOpened'];
      }
    });
    
    this.dataShare.getStickyHeaderTitle().subscribe(result => {
      let url = this.router.url;
      let title = url;
      if (title.includes('dashboard')) {
        if (result['title']) {
          title = result['title'];
        } else {
          title = 'dashboard';
        }
        this.pageLoadedEvent(title);
      }
      if (result['data'] && (url.includes('leadDetail') || url.includes('lineItemDetail') || url.includes('goalDetail'))) {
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
        this.mixpanelService.detailPageLoad('DetailPageLoad', obj);
      }
    });
    setTimeout(() => {
      this.openTabUsingQueryParams();
    }, 1000);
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
      timeSpentOnPageStart2: this.timeSpentOnPageStart2
    };
    sessionStorage.setItem('mixpanelAnalytics', JSON.stringify(obj));
  }

  getSessionData() {
    if (sessionStorage.getItem('mixpanelAnalytics')) {
      let obj = JSON.parse(sessionStorage.getItem('mixpanelAnalytics'));
      this.previousPage = obj.previousPage;
      this.currentPage = obj.currentPage;
      this.timeSpentOnPageStart1 = obj.timeSpentOnPageStart1;
      this.timeSpentOnPageStart2 = obj.timeSpentOnPageStart2;
    }
  }

  newSuperProperties() {
    this.service.getBaseURL('core/users/me/?depth=2&fields=id,username,date_joined,last_login,user_team__name,user_type__name,designation').subscribe(result => {            
      localStorage.setItem('userProfileDetails', JSON.stringify(result));
      this.service.getBaseURL('core/org_user/?fields=team&id=' + result['id']).subscribe(teamResult => {
        if (teamResult?.results?.length && teamResult.results[0]?.team) {
          let newData = Object.assign({}, result, { team: teamResult.results[0].team });
          localStorage.setItem('userProfileDetails', JSON.stringify(newData));
        }
      });
      this.mixpanelService.addSuperProperties();
    });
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
    
  loadHotjar(preferences, user) {
    if (preferences) {
      const hotjarId = preferences[preferences.findIndex(x => x['name'] === "hotjarId")]['value'];
      const hotjarEnabled = preferences[preferences.findIndex(x => x['name'] === "hotjarEnabled")]['value'];
      const hotjarSV = preferences[preferences.findIndex(x => x['name'] === "hotjarSV")]['value'];
      if (hotjarId && hotjarEnabled && hotjarSV) {
        hotjar(hotjarId, hotjarSV);
      }
      const userId = user.id || null;
      const clientDomain = this.currentDomain;
      if (userId && clientDomain) {
        hotjarIdentify(userId, clientDomain);
      }
    }
  }

  setUserIdWithDomain(user) {
    if(user?.id && this.currentDomain) {
      user.id = this.currentDomain + '_' + user.id;
    }
  }
  
  cacheResetCheck() {
    this.service.getBaseURL('cosmetix/configUpdated/?noPagination=true').subscribe(result => {
      if (!localStorage.getItem('configUpdated') || !result?.[0]?.time || new Date(parseInt(localStorage.getItem('configUpdated'))) < new Date(result[0]['time'])) {
        Object.keys(localStorage).filter(key => key.includes('cosmetix')).forEach(key => {
          localStorage.removeItem(key);
        });
        localStorage.setItem('configUpdated', new Date().getTime().toString());
        window.location.reload();
      }
    });
  }

  openTabUsingQueryParams() {
    this.route.queryParams.subscribe(params => {
      // open form side pane
      if (params.hasOwnProperty('createRightPane') && params['createRightPane'] !== null) {
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': DatatableConfig.FORMPANE, 'data': { 'key': params['createRightPane'], 'id': params['editId'] } });
      }
      // open side pane
      if (params.hasOwnProperty('sidePane') && params['sidePane'] !== null) {
        let paneData = Object.assign({}, params);
        if (params.hasOwnProperty('dtTabName')) {
          delete paneData['dtTabName'];
        }
        if (params.hasOwnProperty('navTabName')) {
          delete paneData['navTabName'];
        }
        let paneType = paneData['sidePane'];
        delete paneData['sidePane'];
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': paneType, ...paneData });
      }
      // open datatable tab
      if (params['dtTabName']) {
        this.dataShare.setTabReload({ dtTabName: params['dtTabName'], fromQuery: true });
      }
      // set side nav active
      if (params['navTabName']) {
        this.dataShare.setNavTabReload(params['navTabName']);
      }
    });
  }

  @HostListener('window:keydown', ['$event'])
  onKeyPress(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key == "/" && !this.isLoginPage) {
      if (this.modalService.getModalsCount() > 0 || this.commonSidePaneToggle) {
        return;
      }
      setTimeout(() => {
        this.modalService.show(SearchComponent, {id: 55, class: 'modal-lg modal-dialog-centered rounded' });
      }, 100);
    }
  }
  
  @HostListener("window:beforeunload", ["$event"])
  applicationClose(event: any) {
    this.pageLoadedEvent('/');
  }
}
