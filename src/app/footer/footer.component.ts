import { AfterViewInit, Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent {
  darkDarkBackgroundPage = ['/dashboard'];
  fullDarkPage = 'shadow-blue-color';
  isLoginPage = false;


  constructor(private router: Router) {
    this.router.events.forEach((event:any) => {
      if (event instanceof NavigationEnd) {
        if (event['url'].includes('/login') || event['urlAfterRedirects'].includes('/login')) {
          this.isLoginPage = true;
        } else {
          this.isLoginPage = false;
        }
        if (this.darkDarkBackgroundPage.includes(event.url)) {
          this.fullDarkPage = 'l-color';
        } else {
          this.fullDarkPage = 'shadow-blue-color';
        }
      }
    });
  }

}
