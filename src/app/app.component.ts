import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { MessagingService } from './_services/messaging.service';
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
    private messagingService: MessagingService) {
    this.router.events.forEach((event:any) => {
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

        setTimeout(() => {
          this.loaded = true;
        }, 200);
      }
    });
  }

  callFCMService() {
    this.messagingService.requestPermission();
    this.messagingService.receiveMessage();
  }
}
