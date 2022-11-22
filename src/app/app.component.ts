import { ChangeDetectorRef, Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { DataShareService } from './_services/dataShare.service';
import { DatatableConfig } from './_config/datatable.config';
import { InitialAPIService } from './_services/initialAPI.service';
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
    private dataShare: DataShareService,
    private initialAPI: InitialAPIService,
    private cdr: ChangeDetectorRef) {
    this.router.events.forEach((event:any) => {
      if (event instanceof NavigationEnd) {
        if (event['url'].includes('/login') || event['urlAfterRedirects'].includes('/login')) {
          this.isLoginPage = true;
          this.loaded = true;
        } else {
          this.isLoginPage = false;
          this.loaded = false;
          this.initialAPI.callInitialLoadAPIs().subscribe(result => {
            this.loaded = true;
            this.cdr.detectChanges();
          })
        }
      }
    });
    this.dataShare.getToggleCommonSidePaneState().subscribe(result => {
      if (result) {
        document.querySelector("body").className = result['isOpened'] ? 'overflow-y-hidden' : 'overflow-y-auto';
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
}
