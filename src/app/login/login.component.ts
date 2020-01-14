import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { LoginModel } from './login';

import { AuthenticationService } from '../_services/authentication.service';
import { TextboxField } from '../shared-module/custom-forms/fields/textbox-field';
import { BaseInputField } from '../shared-module/custom-forms/base-input-field';
import { FieldControlService } from '../shared-module/custom-forms/_service/field-control.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  data: LoginModel;
  returnUrl: string;
  loginFields: any[];

  constructor(private formBuilder: FormBuilder,
    private authService: AuthenticationService,
    private router: Router,
    private route: ActivatedRoute,
    private fieldCS: FieldControlService) {
      this.loginFields = this.createLoginForm();
      this.loginForm = this.fieldCS.toFormGroup(this.loginFields);
  }

  ngOnInit() {
    this.authService.logout();
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/core/leadSummary';
  }

  createLoginForm() {
    let questions: BaseInputField<any>[] = [

      new TextboxField({
        key: 'username',
        label: 'USERNAME',
        required: true,
        order: 1,
      }),

      new TextboxField({
        key: 'password',
        label: 'PASSWORD',
        type: 'password',
        order: 2,
        required: true
      })
    ];

    return questions.sort((a, b) => a.order - b.order);
  }

  login() {
    if (this.loginForm.valid) {
      let data = this.loginForm.value;
      data['username'] = 'voiroadmin';
      data['password'] = 'Voiroadmin123';
      data['grant_type'] = 'password';
      // data['client_id'] = 'dqUlAfqdJslpCsifHLMo8zUEtflSbwbdKuzJWsiL';
      // data['client_secret'] = 'kkeZw3sHlYJPNvxuCC4ErOWONsNYdujIqFZgo2bT5EKpmk8GqO2qMUlgY2yoh1N9RmzZPj80gCRy64o8NFksz8vxuYKxdiHGHYs3hLhyXScOEyPgiLPfsQVcqNHeyCtS';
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
