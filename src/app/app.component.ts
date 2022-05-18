import { Component, HostListener } from '@angular/core';
import { Router, NavigationStart, NavigationEnd, ActivatedRoute } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BasicComponent } from './search-module/basic/basic.component';
import { DataShareService } from './_services/dataShare.service';
import { MessagingService } from './_services/messaging.service';
import { BreadcrumbService } from './_services/breadcrumb.service';
import { ErrorHandlingService } from './_services/error-handling.service';
import { DatatableConfig } from './_config/datatable.config';
import { ApiService } from './_services/api.service';
import { UtilsService } from './_services/utils.service';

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
        document.querySelector("body").style.overflow = "auto";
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
    this.dataShare.getToggleAddState().subscribe((result: any) => {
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
        this.setOverflowStyle(result);
      }
    });
    this.dataShare.getToggleEditPaneFomDTState().subscribe(result => {
      if (result) {
        this.editButtonToggle = result['isOpened'];
        this.editID = result['id'];
        this.paneKey = result['key'];
        this.isConfigDisabled = result['isConfigDisabled'];
        this.errorMessage = result['errorMessage'];
        this.setOverflowStyle(result);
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
        this.setOverflowStyle(result);
      }
    });
    this.dataShare.getToggleCommonSidePaneState().subscribe(result => {
      if (result) {
        document.querySelector("body").style.overflow = result['isOpened'] ? 'hidden' : 'auto';
        this.expandSidePane = result.hasOwnProperty('expandSidePane')? result['expandSidePane'] :this.getPaneClass(result['paneType']);
        
        if (result['isOpened']) {
          this.paneData = result;
        }
        this.commonSidePaneToggle = result['isOpened'];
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
          this.dataShare.toggleAddState({'isOpened': true, 'key': params['createRightPane'] });
        }, 500);
      }
      // edit side pane open
      if (params.hasOwnProperty('editRightPane') && params['editRightPane'] !== null) {
        setTimeout(() => {
          this.dataShare.toggleAddState({'isOpened': true, 'key': params['editRightPane'], 'id': params['editId'] });
        }, 500);
      }
      // side pane open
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
        setTimeout(() => {
          this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': paneType, ...paneData });
        }, 1000);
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
}
