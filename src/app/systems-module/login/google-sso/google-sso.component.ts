import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GoogleSSOService } from './google-sso.service';

@Component({
  selector: 'app-google-sso',
  template: ''
})
export class GoogleSsoComponent {
  constructor(
    private route: ActivatedRoute,
    private googleSSOService: GoogleSSOService
  ) {
    this.route.queryParams.subscribe(getParams => {
        const params = {
          'code': getParams['code']
        }
        this.googleSSOService.googleSSOLoginStep2(params);
    });
  }
}
