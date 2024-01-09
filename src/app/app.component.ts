import { ApplicationRef, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { InitialAPIService } from './_services/initialAPI.service';
import { SwUpdate } from '@angular/service-worker';
import { concat, first, interval } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  loaded = false;
  isSystemsPage: boolean;
  version = '{{version}}';

  constructor(private router: Router, private initialAPI: InitialAPIService,
    private cdr: ChangeDetectorRef, private swUpdate: SwUpdate, appRef: ApplicationRef) {
    this.router.events.forEach((event: any) => {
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

    const appIsStable$ = appRef.isStable.pipe(first(isStable => isStable === true));
    const everyOneHour$ = interval(60 * 60 * 1000);
    const everyOneHoursOnceAppIsStable$ = concat(appIsStable$, everyOneHour$);
    everyOneHoursOnceAppIsStable$.subscribe(async () => {
      try {
        const updateFound = await swUpdate.checkForUpdate();
        console.log(updateFound ? 'A new version is available.' : 'Already on the latest version.');
      } catch (err) {
        console.error('Failed to check for updates:', err);
      }
    });
  }

  ngOnInit(): void {
    if (this.swUpdate.isEnabled) {
      this.swUpdate.versionUpdates.subscribe(async evt => {
        switch (evt.type) {
          case 'VERSION_DETECTED':
            console.log(`Downloading new app version: ${evt.version.hash}`);
            break;
          case 'VERSION_READY':
            console.log(`Current app version: ${evt.currentVersion.hash}`);
            console.log(`New app version ready for use: ${evt.latestVersion.hash}`);
            if (confirm('There is new version avaiable. Please click ok to continue the seamless experience with voiro')) {
              await this.swUpdate.activateUpdate();
              location.reload();
            }
            break;
          case 'VERSION_INSTALLATION_FAILED':
            console.log(`Failed to install app version '${evt.version.hash}': ${evt.error}`);
            break;
        }
      });
    }
  }
}
