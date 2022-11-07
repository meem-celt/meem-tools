import { Component, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { LoginModel } from '../_models/login';
import { AuthenticationService } from '../_services/authentication.service';
import { TextboxField } from '../shared-module/custom-forms/text-box/textbox.field';
import { BaseInputField } from '../shared-module/custom-forms/base-input.field';
import { FieldControlService } from '../shared-module/custom-forms/_service/field-control.service';
import { environment } from '../../environments/environment';
import { MessagingService } from '../_services/messaging.service';
import { ApiService } from '../_services/api.service';
import { MixpanelService } from '../_services/mixpanel.service';
import { DataShareService } from './../_services/dataShare.service';
import { NgxOtpField } from '../shared-module/custom-forms/ngx-otp-input/ngx-otp-input.field';
import { StartupService } from '../_services/startUp.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loginForm: UntypedFormGroup;
  data: LoginModel;
  returnUrl: string;
  loginFields: any[];
  errorMessage: string;
  successMessage: string;
  client: {client_id: string, client_logo: string};

  forgotPassword: boolean;
  buttonText: string;
  formAutofilled: boolean = false;
  forgotPasswordSuccess = false;
  resetPasswordSuccess = false;
  resetPassword = false;
  userName: string;
  password: string;
  ephemeralToken: string;
  mfaEnabled: boolean = false;
  mfaOTPPage: boolean = false;
  submitButtonDisabled: boolean = false;
  passwordValidators: any = {};
  

  uidb36: string;
  key: string;

  constructor(private authService: AuthenticationService,
    public router: Router,
    private route: ActivatedRoute,
    private fieldCS: FieldControlService,
    private messagingService: MessagingService,
    private service: ApiService,
    private dataShare: DataShareService,
    private mixpanelService: MixpanelService,
    private startUpService: StartupService) {
  } 

  ngOnInit() {
    this.getClientBase();
    this.route.firstChild.params.subscribe(
      (params: any) => {
        if (params.hasOwnProperty('uidb36') && params.hasOwnProperty('key')) {
          this.uidb36 = params['uidb36'];
          this.key = params['key'];
          this.resetPassword = true;
          this.createResetPasswordForm();
        } else {
          this.createLoginForm();
        }
    });
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/core';
    document.documentElement.style.setProperty('--backgroundImageHeight', "100%");
  }

  ngAfterViewInit() {
    let input = document.getElementById('username');
    if (input) {
      setTimeout(() => {
        if (input.matches(':-internal-autofill-selected')) {
          this.formAutofilled = true;
        }
      }, 250);
    }
  }

  createLoginForm() {
    this.errorMessage = null;
    this.successMessage = null;
    this.forgotPassword = false;
    this.resetPassword = false;
    this.forgotPasswordSuccess = false;
    this.resetPasswordSuccess = false;
    this.mfaOTPPage = false;
    this.buttonText = 'Login';
    let login: BaseInputField<any>[] = [
      new TextboxField({
        key: 'username',
        label: 'USERNAME',
        required: true,
        order: 1,
        metaData: {
          hideRequired: true
        }
      }),
      new TextboxField({
        key: 'password',
        label: 'PASSWORD',
        type: 'password',
        order: 2,
        required: true,
        metaData: {
          hideRequired: true
        }
      })
    ];

    this.loginFields = login.sort((a, b) => a.order - b.order);
    this.loginForm = this.fieldCS.toFormGroup(this.loginFields);
  }

  createForgotForm() {
    this.errorMessage = null;
    this.successMessage = null;
    this.forgotPassword = true;
    this.resetPassword = false;
    this.resetPasswordSuccess = false;
    this.mfaOTPPage = false;
    this.buttonText = 'Send reset link';
    let forgot: BaseInputField<any>[] = [
      new TextboxField({
        key: 'email',
        label: 'EMAIL',
        required: true,
        order: 1,
        regex: "[a-zA-Z0-9.-_-+]{1,}@[a-zA-Z0-9.-]{2,}[.]{1}[a-zA-Z]{2,}",
        errorLabel: "Email",
        metaData: {
          hideRequired: true
        }
      }),
    ];
    this.loginFields = forgot;
    this.loginForm = this.fieldCS.toFormGroup(this.loginFields);
  }

  createResetPasswordForm() {
    this.errorMessage = null;
    this.successMessage = null;
    this.resetPassword = true;
    this.resetPasswordSuccess = false;
    this.mfaOTPPage = false;
    this.buttonText = 'Reset Password';
    let forgot: BaseInputField<any>[] = [
      new TextboxField({
        key: 'password',
        label: 'new password',
        type: 'password',
        order: 1,
        required: true,
        metaData: {"infoPopup": {"heading": "Password must not", 
          "infoList": [`Be same as last ${this.passwordValidators.max_password_history_limit} passwords`,
            `Consist any part of information from user name`]},
          hideRequired: true
        }
      }),
      new TextboxField({
        key: 're_password',
        label: 're-enter new password',
        type: 'password',
        order: 2,
        required: true,
        metaData: {
          hideRequired: true
        }
      })
    ];
    this.loginFields = forgot;
    this.loginForm = this.fieldCS.toFormGroup(this.loginFields);
  }

  createMFAOTPForm() {
    this.errorMessage = null;
    this.successMessage = null;
    this.forgotPassword = false;
    this.resetPassword = false;
    this.forgotPasswordSuccess = false;
    this.resetPasswordSuccess = false;
    this.mfaOTPPage = true;
    this.buttonText = 'Verify';
    let otp: BaseInputField<any>[] = [
      new NgxOtpField({
        key: 'code',
        label: '',
        required: true,
        order: 1,
        metaData: {
          hideRequired: true
        }
      }),
    ];

    this.loginFields = otp.sort((a, b) => a.order - b.order);
    this.loginForm = this.fieldCS.toFormGroup(this.loginFields);
  }

  submit() {
    this.submitButtonDisabled = true;
    this.errorMessage = null;
    this.successMessage = null;
    this.dataShare.setLoaderState({ loading: true, loaderSize: 5 });
    if (this.forgotPassword) {
      this.submitForgotPassword();
    } else if (this.resetPassword) {
      this.submitResetPassword();
    } else if (this.mfaEnabled && this.mfaOTPPage){
      localStorage.clear();
      this.loginMFAStep2()
    } else if(this.mfaEnabled){
      localStorage.clear();
      this.loginMFAStep1()
    } else {
      localStorage.clear();
      this.login();
    }
  }

  submitResetPassword() {
    if (this.loginForm.valid) {
      let data = this.loginForm.value;
      if (data['password'] === data['re_password']) {
        data = {
          uidb36: this.uidb36,
          key: this.key,
          password: data['password']
        };
        this.service.postRestPassword(data).subscribe(result => {
          this.dataShare.setLoaderState({ loading: false });
            if (result) {
              this.submitButtonDisabled = false;
              this.forgotPasswordSuccess = true;
              this.successMessage = result['message'];
              this.errorMessage = "";
              this.resetPasswordSuccess = true;
            }
        }, (error) => {
          this.submitButtonDisabled = false;
          this.dataShare.setLoaderState({ loading: false });
          if (error.hasOwnProperty('error')) {
            if (typeof error.error === "object") {
              if (error.error.hasOwnProperty('non_field_errors') && Array.isArray(error.error.non_field_errors)) {
                this.errorMessage = error.error.non_field_errors;
              }
            } else {
              this.errorMessage = error.error.toString();
            }
          }
        });
      } else {
        this.submitButtonDisabled = false;
        this.dataShare.setLoaderState({ loading: false });
        this.loginForm.controls['re_password'].setErrors({"customError": "Password doesn't match"});
      }
    }
  }

  submitForgotPassword() {
    if (this.loginForm.valid) {
      let data = this.loginForm.value;
      this.service.postRequestRestPassword(data).subscribe(result => {
        this.submitButtonDisabled = false;
        this.forgotPasswordSuccess = true;
        this.dataShare.setLoaderState({ loading: false });
      }, error => {
        this.submitButtonDisabled = false;
        this.dataShare.setLoaderState({ loading: false });
        this.errorMessage = error.toString();
      })
    }
  }

  login() {
    if (this.loginForm.valid) {
      let data = this.loginForm.value;
        data = Object.assign({}, data, environment.test_user);
        this.authService.login(data).subscribe({
          next: (result) => {
            this.setUserAfterLogin();
          },
          error: (error) => {
            this.dataShare.setLoaderState({ loading: false });
            this.submitButtonDisabled = false;
            if ('error_description' in error.error) {
              this.errorMessage = error.error['error_description'];
            }
            this.mixpanelService.loginError(error.error['error_description'] ? error.error['error_description'] : '');
          }
        })
    } else {
      this.router.navigate(['/login']);
    }
  }

  loginMFAStep1(resendCode: boolean = false) {
    if (this.loginForm.valid || resendCode) {
      let data = {};
      if(resendCode) {
        data['username'] = this.userName;
        data['password'] = this.password;
      } else {
        data = this.loginForm.value;
      }
      data = Object.assign({}, data, environment.test_user);
      this.userName = data['username'];
      this.password = data['password'];
      this.authService.loginMFAStep1(data).subscribe((result) => {
        this.submitButtonDisabled = false;
        this.dataShare.setLoaderState({ loading: false });
        this.mfaOTPPage = true;
        this.ephemeralToken = result.ephemeral_token;
        this.createMFAOTPForm();
        if(resendCode) {
          this.successMessage = "OTP re-sent to email successfully."
        }
      }, (error) => {
        this.submitButtonDisabled = false;
        this.dataShare.setLoaderState({ loading: false });
        if (error.status == 400 && 'non_field_errors' in error.error) {
          this.errorMessage = "The username or password entered is incorrect."
        }
        this.mixpanelService.loginError(error.error['error_description'] ? error.error['error_description'] : '');
      })
    } else {
      this.router.navigate(['/login']);
    }
  }

  loginMFAStep2() {
    if (this.loginForm.valid) {
      let data = this.loginForm.value;
      data = Object.assign({}, data);
      data.username = this.userName;
      data.ephemeral_token = this.ephemeralToken;
      this.authService.loginMFAStep2(data).subscribe((result) => {
        this.setUserAfterLogin();
      }, (error) => {
        this.submitButtonDisabled = false;
        this.dataShare.setLoaderState({ loading: false });
        if (error.status == 400 && 'non_field_errors' in error.error) {
          this.errorMessage = "Incorrect code.";
        }
        this.mixpanelService.loginError(error.error['error_description'] ? error.error['error_description'] : '');
      })
    } else {
      this.router.navigate(['/login']);
    }
  }

  resendCode() {
    this.errorMessage = null;
    this.successMessage = null;
    this.dataShare.setLoaderState({ loading: true, loaderSize: 5 });
    this.loginMFAStep1(true);
  }

  setUserAfterLogin() {
    this.service.getUserProfileDetails().subscribe(result => {            
      localStorage.setItem('userProfileDetails', JSON.stringify(result));
      this.mixpanelService.addSuperProperties();
      this.mixpanelService.loggedIn();
      this.messagingService.requestPermission();
      this.messagingService.receiveMessage();
      this.router.navigateByUrl(this.returnUrl);
      this.dataShare.setLoaderState({ loading: false });
      this.submitButtonDisabled = false;
    });
  }

  getClientBase() {
    this.client = this.startUpService.startupData;
    this.mfaEnabled = this.client ? this.client['enable_two_factor_authentication'] : false;
    this.passwordValidators = this.client ? this.client['auth_password_validators']: {};
  }

  getTypeof(variable: any) {
    return (Array.isArray(variable)? 'Array': typeof variable);
  }
}
