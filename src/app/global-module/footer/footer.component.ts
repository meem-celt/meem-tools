import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FooterComponent {
  darkDarkBackgroundPage = ['/dashboard', '/login'];
  fullDarkPage = 'shadow-blue-color';
  isLoginPage = false;
  isTrainingPage = false;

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

    if (url.includes('/training') || urlAfterRedirects.includes('/training')) {
      this.isTrainingPage = true;
    } else {
      this.isTrainingPage = false;
    }

    if (this.darkDarkBackgroundPage.some(el => url.includes(el))) {
      this.fullDarkPage = 'shadow-blue-color';
    } else {
      this.fullDarkPage = 'd-color';
    }
  }
}
