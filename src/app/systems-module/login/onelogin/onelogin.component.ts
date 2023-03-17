import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { AppConfig } from 'src/app/app.config';
import { AuthenticationService } from 'src/app/_services/authentication.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-onelogin',
  template: ''
})
export class OneloginComponent {
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dataShare: DataShareService,
    private http: HttpClient,
    private config: AppConfig,
    private authService: AuthenticationService,
    private utilService: UtilsService
  ) {
    this.route.queryParams.subscribe(getParams => {
      if (getParams.hasOwnProperty("code")) {
        this.dataShare.setLoaderState({ loading: true });
          const params = {
            'code': getParams['code']
          }
          const starttime = new Date().getTime();
          lastValueFrom(this.http.post<any>(this.config.oneloginSSOLoginStep2, params)).then(user => {
              this.authService.assignUser(starttime, user)
              this.authService.setUserAfterLogin();
              this.dataShare.setLoaderState({ loading: false });
          }).catch(error => {
            this.utilService.setToast("Please contact admin for the further support");
            console.error(error.error.errors);
            this.router.navigate(['systems/login'], {state: {errorMessage: error.error.errors.join(" ,")}});
            this.dataShare.setLoaderState({ loading: false });
          });
      } else if (getParams.hasOwnProperty("error") && getParams.hasOwnProperty("error_description")) {
        this.router.navigate(['systems/login'], {state: {errorMessage: decodeURI(getParams["error_description"])}});
        this.dataShare.setLoaderState({ loading: false });
      }
    });
  }
}
