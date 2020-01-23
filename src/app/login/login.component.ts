import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { LoginModel } from './login';

import { AuthenticationService } from '../_services/authentication.service';
import { TextboxField } from '../shared-module/custom-forms/text-box/textbox-field';
import { BaseInputField } from '../shared-module/custom-forms/base-input-field';
import { FieldControlService } from '../shared-module/custom-forms/_service/field-control.service';
import { environment } from '../../environments/environment';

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
<<<<<<< HEAD
      data['username'] = 'voiroadmin';
      data['password'] = 'Voiroadmin123';
      data['grant_type'] = 'password';
      data['client_id'] = 'test123';
      data['client_secret'] = 'test123';
=======
      // data = environment.test_user; // remove this after the login backend if fixed
>>>>>>> a7ac62d1377d8bd1ef1772ee7b3709c8faa21e04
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
