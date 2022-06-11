import { Component, HostListener } from '@angular/core';
import { Router, NavigationStart, NavigationEnd } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BasicComponent } from './search-module/basic/basic.component';
import { DataShareService } from './_services/dataShare.service';
import { MessagingService } from './_services/messaging.service';
import { DatatableConfig } from './_config/datatable.config';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  loaded: boolean = false;
  isLoginPage: boolean;
  commonSidePaneToggle = false;
  paneData: any;
  expandSidePane: boolean;

  constructor(private router: Router,
    private modalService: BsModalService,
    private dataShare: DataShareService,
    private messagingService: MessagingService) {
    this.router.events.forEach((event:any) => {
      // if (event instanceof NavigationStart) {
      //   if (this.commonSidePaneToggle) {
      //     this.dataShare.toggleCommonSidePaneState({ 'isOpened': false });
      //   }
      // }
      if (event instanceof NavigationEnd) {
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
    this.dataShare.getToggleCommonSidePaneState().subscribe(result => {
      if (result) {
        document.querySelector("body").style.overflow = result['isOpened'] ? 'hidden' : 'auto';
        this.expandSidePane = result.hasOwnProperty('expandSidePane') ? result['expandSidePane'] : this.getPaneClass(result['paneType']);
        if (result['isOpened']) {
          this.paneData = result;
        } else if (result['reloadTab']) {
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
        this.commonSidePaneToggle = result['isOpened'];
      }
    });
  }

  getPaneClass(paneType) {
    return (paneType == DatatableConfig.REVENUEPANE || paneType == DatatableConfig.HISTORYPANE);
  }

  callFCMService() {
    this.messagingService.requestPermission();
    this.messagingService.receiveMessage();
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
