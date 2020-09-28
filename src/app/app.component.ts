import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { BreadcrumbService } from './_services/breadcrumb.service';
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'voiro-frontend';
  loaded: boolean = false;
  isLoginPage: boolean;
  message;


  constructor(private router: Router,
    private breadcrumbService: BreadcrumbService) {
    this.router.events.forEach((event:any) => {
      if (event instanceof NavigationEnd) {
        if (event.id === 1 && event.url === event.urlAfterRedirects) {
          let crumbs = JSON.parse(localStorage.getItem('breadcrumbs'));
          this.breadcrumbService.setArray(crumbs);
        }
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