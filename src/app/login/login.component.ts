import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { LoginModel } from './login';

import { AuthenticationService } from '../_services/authentication.service';
import { TextboxField } from '../shared-module/custom-forms/text-box/textbox-field';
import { BaseInputField } from '../shared-module/custom-forms/base-input-field';
import { FieldControlService } from '../shared-module/custom-forms/_service/field-control.service';
import { environment } from '../../environments/environment';
import { MessagingService } from '../_services/messaging.service';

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
  showErrorMessage = false;
  errorMessage: string;

  forgotPassword: boolean;
  buttonText: string;
  formAutofilled: boolean = false;

  constructor(private authService: AuthenticationService,
    private router: Router,
    private route: ActivatedRoute,
    private fieldCS: FieldControlService,
    private messagingService: MessagingService) {
    this.createLoginForm();
  }

  ngOnInit() {
    // this.authService.logout();
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/core';
  }

  ngAfterViewInit() {
    let input = document.getElementById('username');
    setTimeout(() => {
      if (input.matches(':-internal-autofill-selected')) {
        this.formAutofilled = true;
      }
    }, 250);
  }

  createLoginForm() {
    this.showErrorMessage = false;
    this.errorMessage = '';
    this.forgotPassword = false;
    this.buttonText = 'Login';
    let login: BaseInputField<any>[] = [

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

    this.loginFields = login.sort((a, b) => a.order - b.order);
    this.loginForm = this.fieldCS.toFormGroup(this.loginFields);
  }

  createForgotForm() {
    this.showErrorMessage = false;
    this.errorMessage = '';
    this.forgotPassword = true;
    this.buttonText = 'Send Instruction';
    let forgot: BaseInputField<any>[] = [

      new TextboxField({
        key: 'username',
        label: 'USERNAME',
        required: true,
        order: 1,
      }),
    ];
    this.loginFields = forgot;
    this.loginForm = this.fieldCS.toFormGroup(this.loginFields);
  }

  login() {
    this.showErrorMessage = false;
    this.errorMessage = '';
    if (this.loginForm.valid) {
      let data = this.loginForm.value;
      if (this.forgotPassword) {
        this.showErrorMessage = true;
        this.errorMessage = 'Coming Soon ... !'
      } else {
        data = Object.assign({}, data, environment.test_user);
        this.authService.login(data).subscribe((result) => {
          this.messagingService.requestPermission();
          this.messagingService.receiveMessage();
          this.router.navigateByUrl(this.returnUrl);
        }, (error) => {
          console.log(error, 'err');
          if ('error_description' in error.error) {
            this.showErrorMessage = true;
            this.errorMessage = error.error['error_description'];
          }
        })
      }
    } else {
      this.router.navigate(['/login']);
      // console.log('error');
    }
  }
}
