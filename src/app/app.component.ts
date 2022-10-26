import { ChangeDetectorRef, Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { MessagingService } from './_services/messaging.service';
import { InitialAPIService } from './_services/initialAPI.service';
import packageJson from '../../package.json';
import { ApiService } from './_services/api.service';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  loaded = false;
  isLoginPage: boolean;
  version = packageJson.version;

  constructor(private router: Router,
    private initialAPI: InitialAPIService,
    private cdr: ChangeDetectorRef,
    private service: ApiService,
    private messagingService: MessagingService) {
    this.router.events.forEach((event:any) => {
      if (event instanceof NavigationEnd) {
        if (event['url'] === '/') {
          this.router.navigateByUrl('core');
        }
        if (event['url'].includes('/login') || event['urlAfterRedirects'].includes('/login')) {
          this.isLoginPage = true;
          this.loaded = true;
          lastValueFrom(this.service.getBaseURL('core/users/me/?fields=id,username')).then(result => {
            this.router.navigateByUrl('core');
          });
        } else {
          this.isLoginPage = false;
          this.loaded = false;
          this.initialAPI.callInitialLoadAPIs().subscribe(result => {
            this.loaded = true;
            this.cdr.detectChanges();
          })
          this.callFCMService();
        }
      }
    });
  }

  callFCMService() {
    this.messagingService.requestPermission();
    this.messagingService.receiveMessage();
  }
}
