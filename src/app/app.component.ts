import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'voiro-frontend';
  isLoginPage = true;
  constructor(private router: Router) {
    this.router.events.forEach((event:any) => {
      if (event instanceof NavigationEnd) {
        // console.log(event);
        // console.log(this.isLoginPage);
        if (event['url'].includes('/login') || event['urlAfterRedirects'].includes('/login')) {
          this.isLoginPage = true;
        } else {
          this.isLoginPage = false;
        }
      }
    });
  }
}
