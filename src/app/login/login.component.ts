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
import { ApiService } from '../_services/api.service';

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
  client: {client_id: string, client_logo: string};

  forgotPassword: boolean;
  buttonText: string;
  formAutofilled: boolean = false;
  loader = false;
  forgotPasswordSuccess = false;

  constructor(private authService: AuthenticationService,
    private router: Router,
    private route: ActivatedRoute,
    private fieldCS: FieldControlService,
    private messagingService: MessagingService,
    private service: ApiService) {
    this.createLoginForm();
  } 

  ngOnInit() {
    // this.authService.logout();
    this.getClientLogo();
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/core';
    document.documentElement.style.setProperty('--backgroundImageHeight', "100%");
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
    this.forgotPasswordSuccess = false;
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
    this.buttonText = 'Send reset link';
    let forgot: BaseInputField<any>[] = [

      new TextboxField({
        key: 'email',
        label: 'EMAIL',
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
    this.loader= true;
    if (this.loginForm.valid) {
      let data = this.loginForm.value;
      if (this.forgotPassword) {
        this.service.postRestPassword(data).subscribe(result => {
          this.forgotPasswordSuccess = true;
          this.loader = false;
        }, error => {
          console.log(error);
          this.showErrorMessage = true;
          this.errorMessage = error.toString();
        })
      } else {
        data = Object.assign({}, data, environment.test_user);
        this.authService.login(data).subscribe((result) => {
          this.messagingService.requestPermission();
          this.messagingService.receiveMessage();
          this.router.navigateByUrl(this.returnUrl);
          this.loader = false;
        }, (error) => {
          this.loader = false;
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

  getClientLogo() {
    this.service.getBaseURL('core/base/').subscribe(result => {
      if (result && result.hasOwnProperty('client_logo') && result.hasOwnProperty('client_id')) {
        this.client = result;
      }
    })
  ;
  }
}
