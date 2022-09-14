import { ChangeDetectorRef, Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { forkJoin, Observable } from 'rxjs';
import { MessagingService } from './_services/messaging.service';
import { PageComponentActionsService } from './_services/pageConfig.service';
import { PrefrencesService } from './_services/preferences.service';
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
  version = packageJson.version;

  constructor(private router: Router,
    private messagingService: MessagingService,
    private preferences: PrefrencesService,
    private initialAPI: InitialAPIService,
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
  }

  getPaneClass(paneType) {
    return (paneType == DatatableConfig.REVENUEPANE || paneType == DatatableConfig.HISTORYPANE);
  }

  callFCMService() {
    this.messagingService.requestPermission();
    this.messagingService.receiveMessage();
  }
}
