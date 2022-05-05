import { Component, HostListener } from '@angular/core';
import { Router, NavigationStart, NavigationEnd, ActivatedRoute } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BasicComponent } from './search-module/basic/basic.component';
import { DataShareService } from './_services/dataShare.service';
import { MessagingService } from './_services/messaging.service';
import { BreadcrumbService } from './_services/breadcrumb.service';
import { ErrorHandlingService } from './errors-handler/errors-handler/service/error-handling.service';
import { DatatableConfig } from './_config/datatable.config';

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
  historyButtonToggle = false;
  commonSidePaneToggle = false;
  sidePaneToggle = false;
  paneData: any;
  expandSidePane: boolean;
  
  constructor(private router: Router,
    private modalService: BsModalService,
    private dataShare: DataShareService,
    private messagingService: MessagingService,
    private breadcrumbService: BreadcrumbService,
    private route: ActivatedRoute,
    private errorsHandling : ErrorHandlingService) {
    this.router.events.forEach((event:any) => {
      if (event instanceof NavigationStart) {
        if (this.sidePaneToggle) {
          this.dataShare.toggleSidePaneState({ 'isOpened': false });
        }
        if(this.router.navigated) {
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
        if(event['url'] === '/') {
          this.router.navigateByUrl('core');
        }
        if (event['url'].includes('/login') || event['urlAfterRedirects'].includes('/login')) {
          this.isLoginPage = true;
        } else {
          this.isLoginPage = false;
          this.callFCMService();
        }
        if (event['url'].includes('/tickets') || event['url'].includes('/revenueDrilldown')) {
          document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%, #181A27, #181A27)';
        } else if (event['url'].includes('/dashboard')) {
          document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%, #1A1C2A, #1A1C2A)';
        } else {
          document.getElementsByTagName('body')[0].style.backgroundImage = 'radial-gradient(circle at 100% 100%, #2B2E43, #181A27)';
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
    this.dataShare.getToggleSidePaneState().subscribe(result => {
      if (result) {
        this.sidePaneToggle = result['isOpened'];
        document.querySelector("body").style.overflow = result['isOpened'] ? 'hidden' : 'auto';

        if (result['isOpened']) {
          this.paneKey = result['key'];
          this.editID = result['id'] ? result['id'] : null;
          this.editName = result['name'] ? result['name'] : null;
          this.isActionItemPane = result['isActionItemPane'] ? result['isActionItemPane'] : null;
          this.parentEntityId = result['parentEntityId'] ? result['parentEntityId'] : null;
          this.isConfigDisabled = result['isConfigDisabled'] ? result['isConfigDisabled'] : null;
          this.errorMessage = result['errorMessage'] ? result['errorMessage'] : null;
        } 
      }
    });
    this.dataShare.getToggleCommonSidePaneState().subscribe(result => {
      if (result) {
        document.querySelector("body").style.overflow = result['isOpened'] ? 'hidden' : 'auto';
        this.expandSidePane = result.hasOwnProperty('expandSidePane') ? result['expandSidePane'] : this.getPaneClass(result['paneType']);
        if (result['isOpened']) {
          this.paneData = result;
          this.commonSidePaneToggle = result['isOpened'];
        } else {
          if (result['reloadTab']) {
            this.dataShare.setTabReload(result['reloadTab']);
          } else if (result['redirectUrl']) {
            setTimeout(() => {
              if (result['queryParams']) {
                this.router.navigate([result['redirectUrl']], { queryParams: result['queryParams'] });
              } else {
                this.router.navigate([result['redirectUrl'], result['navigateId']]);
              }
            }, 2000);
          }
        }
      }
    });
    this.openTabUsingQueryParams();
  }

  getPaneClass(paneType) {
    return (paneType == DatatableConfig.REVENUEPANE || paneType == DatatableConfig.HISTORYPANE);
  }

  setOverflowStyle(result) {
    if (result['isOpened']) {
      document.querySelector("body").style.overflow = "hidden";
    } else {
      document.querySelector("body").style.overflow = "auto";
    }
  }

  openTabUsingQueryParams() {
    this.route.queryParams.subscribe(params => {
      // create side pane open
      if (params.hasOwnProperty('createRightPane') && params['createRightPane'] !== null) {
        setTimeout(() => {
          this.dataShare.toggleSidePaneState({'isOpened': true, 'key': params['createRightPane'], 'id': params['editId'] });
        }, 500);
      }
      // open datatable tab
      if (params['dtTabName']) {
        setTimeout(() => {
          this.dataShare.setTabReload({ dtTabName: params['dtTabName'], fromQuery: true });
        }, 500);
      }
      // set side nav active
      if (params['navTabName']) {
        setTimeout(() => {
          this.dataShare.setNavTabReload(params['navTabName']);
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
}
