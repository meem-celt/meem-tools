import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'voiro-frontend';
  loaded: boolean = false;
  isLoginPage: boolean;
  constructor(private router: Router) {
    this.router.events.forEach((event:any) => {
      if (event instanceof NavigationEnd) {
        if(event['url'] === '/') {
          this.router.navigateByUrl('core/leadSummary');
        }
        if (event['url'].includes('/login') || event['urlAfterRedirects'].includes('/login')) {
          this.isLoginPage = true;
        } else {
          this.isLoginPage = false;
        }
        setTimeout(() => {
          this.loaded = true;
        }, 200);
      }
    });
  }
}