import { ChangeDetectorRef, Component, HostListener } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { forkJoin, Observable } from 'rxjs';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BasicComponent } from './search-module/basic/basic.component';
import { DataShareService } from './_services/dataShare.service';
import { MessagingService } from './_services/messaging.service';
import { PageComponentActionsService } from './_services/pageConfig.service';
import { PrefrencesService } from './_services/preferences.service';
import { DatatableConfig } from './_config/datatable.config';
import packageJson from '../../package.json';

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
  version = packageJson.version;

  constructor(private router: Router,
    private modalService: BsModalService,
    private dataShare: DataShareService,
    private messagingService: MessagingService,
    private preferences: PrefrencesService,
    private pageConfig: PageComponentActionsService,
    private cdr: ChangeDetectorRef) {
    this.router.events.forEach((event:any) => {
      if (event instanceof NavigationEnd) {
        if (event['url'] === '/') {
          this.router.navigateByUrl('core');
        }
        if (event['url'].includes('/login') || event['urlAfterRedirects'].includes('/login')) {
          this.isLoginPage = true;
          this.loaded = true;
        } else {
          this.isLoginPage = false;
          this.loaded = false;
          let initialApis: Observable<any>[] = [];
          initialApis.push(this.pageConfig.getPagePermissions());
          initialApis.push(this.pageConfig.getPageComponentActions());
          initialApis.push(this.preferences.getPreferences());
          forkJoin(initialApis).subscribe(result => {
            this.loaded = true;
            this.cdr.detectChanges();
          });
          this.callFCMService();
        }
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
      if (this.modalService.getModalsCount() > 0 || this.commonSidePaneToggle) {
        return;
      }
      setTimeout(() => {
        this.modalService.show(BasicComponent, {id: 55, class: 'modal-lg modal-dialog-centered rounded' });
      }, 100);
    }
  }
}
