import { ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { Router, NavigationEnd, NavigationStart, ActivatedRoute, ResolveStart } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { NgxHotjarService } from 'ngx-hotjar';
import { Userpilot } from 'userpilot';
import { BsModalService } from 'ngx-bootstrap/modal';
import { SearchComponent } from '../search/search.component';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';
import { MessagingService } from 'src/app/_services/messaging.service';
import { UserService } from 'src/app/_services/user.service';
import { StartupService } from 'src/app/_services/startUp.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-analytics',
  templateUrl: './analytics.component.html',
  styleUrls: ['./analytics.component.scss']
})
export class AnalyticsComponent implements OnInit {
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
  userPilotEnabled = false;
  isSystemsPage = true;
  loader: any;
  topHalfBoundHeight: number;

  constructor(
    private hjService: NgxHotjarService,
    private mixpanelService: MixpanelService,
    private router: Router,
    private route: ActivatedRoute,
    private dataShare: DataShareService,
    private service: ApiService,
    private preferences: PrefrencesService,
    private breadcrumbService: BreadcrumbService,
    private errorsHandling : ErrorHandlingService,
    private modalService: BsModalService,
    private cdr: ChangeDetectorRef,
    private messagingService: MessagingService, 
    private userService: UserService,
    private startUpService: StartupService
  ) {
    this.mixpanelService.initializeMixPanel();
    this.userDetails = { ...this.userService.userProfileDetails };
    if (!this.router.url.includes('systems')) {
      this.isSystemsPage = false;
    }
    this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationStart) {
        if (!this.userService?.userProfileDetails && localStorage.getItem('userProfileDetails')) {
          this.userService.userProfileDetails = JSON.parse(localStorage.getItem('userProfileDetails'));
        }
        if (event['url'] === '/') {
          if (!localStorage.getItem('currentUser') || !this.userService.userProfileDetails?.landing_page) {
            localStorage.clear();
            sessionStorage.clear();
            this.router.navigateByUrl('/systems/login');
          } else {
            this.router.navigateByUrl(this.userService.userProfileDetails.landing_page);
          }
        }
        this.timeSpentOnPageEnd = new Date().getTime();
        if (!this.mixpanelService.superProperties) {
          if (this.userService.userProfileDetails) {
            this.mixpanelService.addSuperProperties();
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
      if (event instanceof ResolveStart) {
        if (event.url != event.urlAfterRedirects) {
          if (['/systems/pageNotFound', '/systems/permissionDenied'].includes(event.urlAfterRedirects)) {
            localStorage.setItem('previousUrl', event.url);
          } else {
            localStorage.removeItem('previousUrl');
          }
        }
        let route = event.url;
        let routeRedirect = event.urlAfterRedirects;
        if (route.includes('ticket') || route.includes('revenueDrilldown') || route.includes('revenueRecon') || route.includes('sdm')) {
          document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%, #181A27, #181A27)';
        } else if (route.includes('dashboard')) {
          document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%, #1A1C2A, #1A1C2A)';
        } else if (route.includes('settings')) {
          document.getElementsByTagName('body')[0].style.backgroundImage = 'linear-gradient(180deg, #1A1C2A 40%, #DFDFE6 40%)';
        } else {
          document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%, #2B2E43, #181A27)';
        }
        if (route.includes('settings') || route.includes('dashboard') || route.includes('login')) {
          document.documentElement.style.setProperty('--backgroundImageHeight', '100%');
        } else if (route.includes('simulation') || route.includes('notification') || route.includes('creatives')) {
          document.documentElement.style.setProperty('--backgroundImageHeight', '50%');
        } else if (route.includes('systems') || routeRedirect.includes('systems')) {
          document.documentElement.style.setProperty('--backgroundImageHeight', '0%');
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
          this.pageLoadedEvent('Login');
          this.initialLoad = true;
          lastValueFrom(this.service.getBaseURL('core/users/me/?fields=id,username')).then(result => {
            this.router.navigateByUrl('core');
          });
        } else if (event['url'].includes('systems') || event['urlAfterRedirects'].includes('systems')) {
          this.isSystemsPage = true;
          if (!this.initialLoad) {
            this.userService.load().subscribe();
          }
        } else {
          this.isSystemsPage = false;
          if (environment.cache) {
            if (this.cacheResetInterval) {
              clearInterval(this.cacheResetInterval);
            }
            this.cacheResetCheck();
            this.cacheResetInterval = setInterval(() => {
              this.cacheResetCheck();
            }, 3600000);
          } else {
            this.clearCosmetixCache();
          }
          if (this.initialLoad) {
            this.initialLoad = false;
            this.preferences.getPreferences().subscribe(preferences => {
              if (preferences) {
                this.userPilot(preferences, this.userDetails);
                this.loadHotjar(preferences, this.userDetails);
              }
            });
            this.callFCMService();
          } else {
            this.userService.load().subscribe();
            this.startUpService.load();
            if (this.userPilotEnabled) {
              Userpilot.reload();
            }
          }
          sessionStorage.removeItem('wizard');
          sessionStorage.removeItem('wizardProcessed');
        }
        let url = this.router.url;
        let title = url;
        if (title.split('/').length == 4) {
          let titleArray = title.split('/');
          titleArray.pop();
          title = titleArray.join('/');
        }
        this.pageLoadedEvent(title);
        if (!(event['url'].includes('dashboard') || event['url'].includes('systems') || event['url'].includes('settings'))) {
          this.topHalf();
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

  ngOnInit(): void {
    this.dataShare.getLoaderState().subscribe(result => {
      if (result) {
        this.loader = result;
        this.cdr.detectChanges();
      }
    });
  }

  topHalf() {
    const topHalf = document.getElementsByClassName('top-half');
    if (topHalf.length) {
      let topHalfBoundHeight = topHalf[0].getBoundingClientRect().height;
      if (topHalfBoundHeight) {
        document.documentElement.style.setProperty('--backgroundImageHeight', (topHalfBoundHeight + 255).toString() + 'px');
      }
      if (this.topHalfBoundHeight && this.topHalfBoundHeight == topHalfBoundHeight) {
        return;
      }
      this.topHalfBoundHeight = topHalfBoundHeight;
    }
    setTimeout(() => {
      this.topHalf();
    }, 100);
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

  userPilot(preferences, users) {    
    if (preferences && users) {
      const userPiloKey = preferences[preferences.findIndex(x => x['name'] === 'userPilotKey')]['value'];
      this.userPilotEnabled = preferences[preferences.findIndex(x => x['name'] === 'userPilotEnabled')]['value'];
      if (userPiloKey && this.userPilotEnabled) {
        Userpilot.initialize(userPiloKey);
        Userpilot.identify(users.id, { name: users.first_name, email: users.email, created_at: users.last_login });
      }
    }
  }
    
  loadHotjar(preferences, user) {
    if (preferences) {
      const hotjarId = preferences[preferences.findIndex(x => x['name'] === 'hotjarId')]['value'];
      const hotjarEnabled = preferences[preferences.findIndex(x => x['name'] === 'hotjarEnabled')]['value'];
      const hotjarSV = preferences[preferences.findIndex(x => x['name'] === 'hotjarSV')]['value'];
      if (hotjarId && hotjarEnabled && hotjarSV) {
        this.hjService.hj(hotjarId, hotjarSV);
      }
      const userId = user?.id || null;
      const clientDomain = this.currentDomain;
      if(userId && clientDomain){
        this.hjService.hj('identify', userId, {
          'environment': clientDomain,
      });
      }
    }
  }

  setUserIdWithDomain(user) {
    if (user?.id && this.currentDomain) {
      user.id = this.currentDomain + '_' + user.id;
    }
  }
  
  cacheResetCheck() {
    lastValueFrom(this.service.getBaseURL('cosmetix/configUpdated/?noPagination=true&fields=time')).then(result => {
      if (!(result?.[0]?.time && localStorage.getItem('configUpdated') && parseInt(localStorage.getItem('configUpdated')) === new Date(result[0]['time']).getTime())) { 
        this.clearCosmetixCache();
        localStorage.setItem('configUpdated', (result?.[0]?.time ? new Date(result[0]['time']) : new Date()).getTime().toString());
      }
    }).catch(error => {
      this.clearCosmetixCache();
    });
  }

  clearCosmetixCache() {
    Object.keys(localStorage).filter(key => key.includes('cosmetix')).forEach(key => {
      localStorage.removeItem(key);
    });
    // location.reload();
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

  callFCMService() {
    this.messagingService.requestPermission();
    this.messagingService.receiveMessage();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyPress(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key == '/' && !this.isSystemsPage) {
      if (this.modalService.getModalsCount() > 0 || this.commonSidePaneToggle) {
        return;
      }
      setTimeout(() => {
        this.modalService.show(SearchComponent, {id: 12, class: 'modal-lg modal-dialog-centered rounded' });
      }, 100);
    }
  }
  
  @HostListener('window:beforeunload', ['$event'])
  applicationClose(event: any) {
    this.pageLoadedEvent('/');
  }
}
