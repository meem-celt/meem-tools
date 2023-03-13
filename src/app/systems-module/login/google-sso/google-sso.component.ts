import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { AppConfig } from 'src/app/app.config';
import { AuthenticationService } from 'src/app/_services/authentication.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-google-sso',
  template: ''
})
export class GoogleSsoComponent {
  constructor(
    private route: ActivatedRoute,
    private dataShare: DataShareService,
    private http: HttpClient,
    private config: AppConfig,
    private authService: AuthenticationService
  ) {
    this.route.queryParams.subscribe(getParams => {
      this.dataShare.setLoaderState({ loading: true });
        const params = {
          'code': getParams['code']
        }
        const starttime = new Date().getTime();
        lastValueFrom(this.http.post<any>(this.config.googleSSOLoginStep2, params)).then(user => {
            this.authService.assignUser(starttime, user)
            this.authService.setUserAfterLogin();
            this.dataShare.setLoaderState({ loading: false });
        });
    });
  }
}
