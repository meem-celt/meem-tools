import { ChangeDetectorRef, Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { InitialAPIService } from './_services/initialAPI.service';
import packageJson from '../../package.json';
import { LogoService } from './_services/logo.service';
import { ApiService } from './_services/api.service';
import { lastValueFrom } from 'rxjs';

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
    private initialAPI: InitialAPIService,
    private cdr: ChangeDetectorRef,
    private logoService: LogoService) {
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
          this.logoService.load();
        }
      }
    });
  }
}
