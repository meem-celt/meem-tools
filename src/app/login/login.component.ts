import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { LoginModel } from './login';

import { AuthenticationService } from '../_services/authentication.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  data: LoginModel;
  returnUrl: string;

  constructor(private formBuilder: FormBuilder,
    private authService: AuthenticationService,
    private router: Router,
    private route: ActivatedRoute) {
    this.loginForm = this.formBuilder.group({
      username: ['', [Validators.required]],
      password: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.authService.logout();
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/core/leadSummary';
  }

  login() {
    if (this.loginForm.valid) {
      let data = this.loginForm.value;
      data['username'] = 'voiroadmin';
      data['password'] = 'Voiroadmin123';
      data['grant_type'] = 'password';
      data['client_id'] = 'test123';
      data['client_secret'] = 'test123';
      this.authService.login(data).subscribe((result) => {
        this.router.navigate([this.returnUrl]);
      }, error => {
        // console.log('failed to login');
      })
    } else {
      this.router.navigate(['/login']);
      // console.log('error');
    }
  }
}
