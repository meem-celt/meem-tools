import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { InitialAPIService } from './_services/initialAPI.service';
import packageJson from '../../package.json';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent  {
  loaded = false;
  isSystemsPage: boolean;
  version = packageJson.version;

  constructor(private router: Router,
    private initialAPI: InitialAPIService,
    private cdr: ChangeDetectorRef) {
    this.router.events.forEach((event:any) => {
      if (event instanceof NavigationEnd) {
        if (event['url'].includes('systems') || event['urlAfterRedirects'].includes('systems')) {
          this.isSystemsPage = true;
          this.loaded = true;
          this.cdr.detectChanges();
        } else {
          this.isSystemsPage = false;
          this.loaded = false;
          this.initialAPI.callInitialLoadAPIs().subscribe(result => {
            this.loaded = true;
            this.cdr.detectChanges();
          });
        }
      }
    });
  }
}
