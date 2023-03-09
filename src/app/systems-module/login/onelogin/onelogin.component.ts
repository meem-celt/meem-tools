import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { OneloginSSOService } from './onelogin-sso.service';

@Component({
  selector: 'app-onelogin',
  template: ''
})
export class OneloginComponent {
  constructor(
    private route: ActivatedRoute,
    private oneloginSSOService: OneloginSSOService
  ) {
    this.route.queryParams.subscribe(getParams => {
        const params = {
          'code': getParams['code']
        }
        this.oneloginSSOService.oneloginSSOLoginStep2(params);
    });
  }
}
