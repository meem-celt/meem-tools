import { Component, HostListener } from '@angular/core';
import { Router, NavigationStart, NavigationEnd, ActivatedRoute } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BasicComponent } from './search-module/basic/basic.component';
import { DataShareService } from './_services/dataShare.service';
import { MessagingService } from './_services/messaging.service';
import { BreadcrumbService } from './_services/breadcrumb.service';
import { SnackbarService } from './snackbar/service/snackbar.service';
import * as FullStory from '@fullstory/browser';
import { ApiService } from './_services/api.service';
import { getTime, getDay } from 'date-fns';
import { PrefrencesService } from './_services/preferences.service';
import { ErrorHandlingService } from './errors-handler/errors-handler/service/error-handling.service';
declare var userpilotSettings: any;
declare var userpilotInitiatorSDK: any;
declare var hotjar: any;

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'voiro-frontend';
  loaded: boolean = false;
  isLoginPage: boolean;
  message;
  addButtonToggle = false;
  editButtonToggle = false;
  paneKey: string;
  editID: number;
  navigationUrl;
  editName;
  addActionButtonToggle = false;
  editActionButtonToggle = false;
  isActionItemPane = false;
  parentEntityId;
  isConfigDisabled = false;
  errorMessage;

  constructor(private router: Router,
    private modalService: BsModalService,
    private dataShare: DataShareService,
    private service: ApiService,
    private preferences: PrefrencesService,
    private messagingService: MessagingService,
    private breadcrumbService: BreadcrumbService,
    private snackbar: SnackbarService,
    private route: ActivatedRoute,
    private errorsHandling : ErrorHandlingService) {
    this.router.events.forEach((event:any) => {
      if (event instanceof NavigationStart) {
        document.querySelector("body").style.overflow = "auto";
        if(this.router.navigated) {
          this.errorsHandling.clear();
        }
      }
      if (event instanceof NavigationEnd) {
        if (event.id === 1 && event.url === event.urlAfterRedirects) {
          let crumbs = JSON.parse(localStorage.getItem('breadcrumbs'));
          this.breadcrumbService.setArray(crumbs);
        }
        if(event['url'] === '/') {
          this.router.navigateByUrl('core');
        }
        if (event['url'].includes('/login') || event['urlAfterRedirects'].includes('/login')) {
          this.isLoginPage = true;
        } else {
          this.isLoginPage = false;
          this.callFCMService();
          this.fullStoryUser();
          this.userPilot();
          userpilotInitiatorSDK.reload();
          this.loadHotjar();
        }

        setTimeout(() => {
          this.loaded = true;
        }, 200);
      }
    });
    this.dataShare.getToggleGlobalSearch().subscribe(result => {
      if (!result) {
        this.modalService.hide(1);
      }
    });
    this.dataShare.getToggleAddState().subscribe(result => {
      if(result) {
        if(result['isActionItemPane']) { 
          this.addActionButtonToggle = result['isOpened'];
          this.isActionItemPane = result['isActionItemPane'];
          this.editID = result['id'];
          this.parentEntityId = result['parentEntityId'];
        } else {
          if (result.hasOwnProperty('id') && result['id']) {
            this.editID = result['id'];
            this.editButtonToggle = result['isOpened'];
          } else {
            this.addButtonToggle = result['isOpened'];
          }
        }
        this.paneKey = result['key'];
        if(result['navigationUrl']) {
          this.navigationUrl = result['navigationUrl'];
        }
        if(result['navigateId'] && this.navigationUrl && !result['isOpened']) {
          this.router.navigate([this.navigationUrl, result['navigateId']]);
          this.navigationUrl = '';
        }
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
    });
    this.dataShare.getToggleEditPaneFomDTState().subscribe(result => {
      if (result) {
        this.editButtonToggle = result['isOpened'];
        this.editID = result['id'];
        this.paneKey = result['key'];
        this.isConfigDisabled = result['isConfigDisabled'];
        this.errorMessage = result['errorMessage'];
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
    });
    this.dataShare.getToggleEditPaneState().subscribe(result => {
      if (result) {
        if(result['isActionItemPane']) {
          this.editActionButtonToggle = result['isOpened'];
          this.editID = result['id'];
          this.editName = result['name'];
          this.paneKey = result['key'];
          this.isActionItemPane = result['isActionItemPane'];
        }
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
    });
    this.showSnackBar();
    this.openTabUsingQueryParams();
  }

  openTabUsingQueryParams() {
    this.route.queryParams.subscribe(params => {
      // create side pane open
      if (params.hasOwnProperty('createRightPane') && params['createRightPane'] !== null) {
        setTimeout(() => {
          this.dataShare.toggleAddState({'isOpened': true, 'key': params['createRightPane'] });
        }, 500);
      }
      // edit side pane open
      if (params.hasOwnProperty('editRightPane') && params['editRightPane'] !== null) {
        setTimeout(() => {
          this.dataShare.toggleAddState({'isOpened': true, 'key': params['editRightPane'], 'id': params['editId'] });
        }, 500);
      }
      // open datatable tab
      if (params.hasOwnProperty('dtTabName') && params['dtTabName'] !== null) {
        setTimeout(() => {
          this.dataShare.setTabReload({ dtTabName: params['dtTabName'], fromQuery: true });
        }, 500);
      }
      // set side nav active
      if (params.hasOwnProperty('navTabName') && params['navTabName'] !== null) {
        setTimeout(() => {
          this.dataShare.setNavTabReload( params['navTabName'] );
        }, 500);
      }
    });
  }

  callFCMService() {
    this.messagingService.requestPermission();
    this.messagingService.receiveMessage();
    this.message = this.messagingService.currentMessage;
  }


  @HostListener('window:keydown', ['$event'])
  onKeyPress(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key == "/" && !this.isLoginPage) {
      if (this.modalService.getModalsCount() > 0) {
        this.modalService.hide(55);
      }
      setTimeout(() => {
        this.modalService.show(BasicComponent, {id: 55, class: 'modal-lg modal-dialog-centered rounded' });
      }, 100);
    }
  }

  showSnackBar() {
    this.dataShare.getSnackBarShow().subscribe((result: any) => {
      this.snackbar.add(result);
    });
  }

  fullStoryUser() {
    this.preferences.getPreferences().subscribe(result => {
      const fullStoryKey = result[result.findIndex(x => x['name'] ==="fullStoryKey")]['value'];
      const fullStoryEnabled = result[result.findIndex(x => x['name'] ==="fullStoryEnabled")]['value'];
      if (fullStoryEnabled && fullStoryKey) {
        this.service.getUserProfileDetails().subscribe(result => {
          FullStory.init({ orgId: fullStoryKey });
          FullStory.identify(result.email, {
            displayName: result.username,
            email: result.email,
            lastLogin: result.last_login,
            dayOfWeek: getDay(new Date(result.last_login)),
            timeOfDay: getTime(new Date(result.last_login))
          });
        });
      }
    });
  }

  userPilot() {
    this.preferences.getPreferences().subscribe(result => {
      const userPiloKey = result[result.findIndex(x => x['name'] === "userPilotKey")]['value'];
      const UserPilotEnabled = result[result.findIndex(x => x['name'] === "userPilotEnabled")]['value'];
      if (userPiloKey && UserPilotEnabled) {
        this.service.getUserProfileDetails().subscribe(result => {
          userpilotSettings = { token: userPiloKey };
          userpilotInitiatorSDK.init();
          userpilotInitiatorSDK.identify(result.id, { name: result.first_name, email: result.email, created_at: result.last_login });
        });
      } else {
        userpilotSettings = { token: undefined };
      }
    });
  }
    
  loadHotjar() {
    this.preferences.getPreferences().subscribe(result => {
      const hotjarId = result[result.findIndex(x => x['name'] === "hotjarId")]['value'];
      const hotjarEnabled = result[result.findIndex(x => x['name'] === "hotjarEnabled")]['value'];
      const hotjarSV = result[result.findIndex(x => x['name'] === "hotjarSV")]['value'];
      if (hotjarId && hotjarEnabled && hotjarSV) {
        hotjar(hotjarId, hotjarSV);
      }
    })
  }
}
