import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { AuthenticationService } from 'src/app/_services/authentication.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { AppConfig } from 'src/app/app.config';

@Component({
  selector: 'app-azure',
  template: ''
})
export class AzureComponent {
  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private http: HttpClient,
    private config: AppConfig,
    private authService: AuthenticationService,
    private utilService: UtilsService
  ) {
    const getParams = this.utilService.getParamsFromFragment(this.router.url);
    if (getParams.hasOwnProperty('access_token')) {
      this.dataShare.setLoaderState({ loading: true });
      const params = {
        'access_token': getParams['access_token']
      };
      const starttime = new Date().getTime();
      lastValueFrom(this.http.post<any>(this.config.voiro_sso_auth_login_step2, params)).then(user => {
        this.authService.assignUser(starttime, user)
        this.authService.setUserAfterLogin();
      }).catch(error => {
        this.utilService.setToast('Please contact admin for the further support');
        console.error(error.error.errors);
        this.router.navigate(['systems/login'], { state: { errorMessage: error.error.errors.join(' ,') } });
        this.dataShare.setLoaderState({ loading: false });
      });
    } else if (getParams.hasOwnProperty('error') && getParams.hasOwnProperty('error_description')) {
      this.router.navigate(['systems/login'], { state: { errorMessage: decodeURI(getParams['error_description']) } });
      this.dataShare.setLoaderState({ loading: false });
    }
  }
}
