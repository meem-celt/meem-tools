import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent {
  darkDarkBackgroundPage = ['/dashboard', '/login'];
  fullDarkPage = 'shadow-blue-color';
  isLoginPage = false;
  isLearnPage = false;

  constructor(private router: Router) {
    this.checkURL(router.url);
    router.events.subscribe((event:any) => {
      if (event instanceof NavigationEnd) {
        this.checkURL(event.url, event.urlAfterRedirects);
      }
    });
  }

  checkURL(url, urlAfterRedirects="") {
    if (url.includes('/login') || urlAfterRedirects.includes('/login')) {
      this.isLoginPage = true;
    } else {
      this.isLoginPage = false;
    }

    if (url.includes('/learn') || urlAfterRedirects.includes('/learn')) {
      this.isLearnPage = true;
    } else {
      this.isLearnPage = false;
    }

    if (this.darkDarkBackgroundPage.some(el => url.includes(el))) {
      this.fullDarkPage = 'shadow-blue-color';
    } else {
      this.fullDarkPage = 'd-color';
    }
  }
}
