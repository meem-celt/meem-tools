import { ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { LoginModel } from '../../_models/login';
import { AuthenticationService } from '../../_services/authentication.service';
import { TextboxField } from '../../shared-module/custom-forms/text-box/textbox.field';
import { BaseInputField } from '../../shared-module/custom-forms/base-input.field';
import { environment } from '../../../environments/environment';
import { ApiService } from '../../_services/api.service';
import { MixpanelService } from '../../_services/mixpanel.service';
import { DataShareService } from '../../_services/dataShare.service';
import { NgxOtpField } from '../../shared-module/custom-forms/ngx-otp-input/ngx-otp-input.field';
import { StartupService } from '../../_services/startUp.service';
import { Client } from '../../_models/client.model';
import { AppConfig } from 'src/app/app.config';
import { UserService } from 'src/app/_services/user.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loginForm: UntypedFormGroup;
  data: LoginModel;
  returnUrl: string;
  loginFields: BaseInputField<any>[];
  errorMessage: string;
  successMessage: string;
  client: Client;
  forgotPassword: boolean;
  buttonText: string;
  forgotPasswordSuccess = false;
  resetPasswordSuccess = false;
  resetPassword = false;
  userName: string;
  password: string;
  ephemeralToken: string;
  mfaEnabled: boolean = false;
  mfaOTPPage: boolean = false;
  submitButtonDisabled: boolean = false;
  uidb36: string;
  key: string;
  submitForm = 0;

  constructor(private authService: AuthenticationService,
    public router: Router,
    private route: ActivatedRoute,
    private service: ApiService,
    private dataShare: DataShareService,
    private mixpanelService: MixpanelService,
    private startUpService: StartupService,
    private userService: UserService,
    private cdr: ChangeDetectorRef,
    private config: AppConfig) {
  } 

  ngOnInit() {
    this.getClientBase();
    this.route.params.subscribe((params: any) => {
      if (params.hasOwnProperty('uidb36') && params.hasOwnProperty('key')) {
        this.uidb36 = params['uidb36'];
        this.key = params['key'];
        this.resetPassword = true;
        this.createResetPasswordForm();
      } else {
        this.createLoginForm();
      }
    });
    const stateData = this.router.getCurrentNavigation().extras.state;
    if (stateData && Object.keys(stateData).length > 0) {
      if (stateData.hasOwnProperty("errorMessage")) {
        this.errorMessage = stateData["errorMessage"];
      }
    }
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/core';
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
    this.loginFields = [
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
  }

  createForgotForm() {
    this.errorMessage = null;
    this.successMessage = null;
    this.forgotPassword = true;
    this.resetPassword = false;
    this.resetPasswordSuccess = false;
    this.mfaOTPPage = false;
    this.buttonText = 'Send reset link';
    this.loginFields = [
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
  }

  createResetPasswordForm() {
    this.errorMessage = null;
    this.successMessage = null;
    this.resetPassword = true;
    this.resetPasswordSuccess = false;
    this.mfaOTPPage = false;
    this.buttonText = 'Reset Password';
    this.loginFields = [
      new TextboxField({
        key: 'password',
        label: 'new password',
        type: 'password',
        order: 1,
        required: true,
        metaData: {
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
    this.loginFields = [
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
  }

  submit(data: any) {
    this.submitButtonDisabled = true;
    this.errorMessage = null;
    this.successMessage = null;
    this.dataShare.setLoaderState({ loading: true, loaderSize: 5 });
    if (this.forgotPassword) {
      this.submitForgotPassword(data);
    } else if (this.resetPassword) {
      this.submitResetPassword(data);
    } else if (this.mfaEnabled && this.mfaOTPPage){
      this.loginMFAStep2(data);
    } else if (this.mfaEnabled) {
      localStorage.clear();
      this.loginMFAStep1(data);
    } else {
      localStorage.clear();
      this.login(data);
    }
  }

  submitResetPassword(data: any) {
    if (data['password'] === data['re_password']) {
      data = {
        uidb36: this.uidb36,
        key: this.key,
        password: data['password']
      };
      this.service.postRestPassword(data).subscribe({ next: result => {
        this.dataShare.setLoaderState({ loading: false });
        if (result) {
          this.submitButtonDisabled = false;
          this.forgotPasswordSuccess = true;
          this.successMessage = result['message'];
          this.errorMessage = "";
          this.resetPasswordSuccess = true;
        }
        this.cdr.detectChanges();
      }, error: error => {
        this.submitButtonDisabled = false;
        this.dataShare.setLoaderState({ loading: false });
        if (error?.error) {
          if (error.error?.non_field_errors && Array.isArray(error.error.non_field_errors)) {
            this.errorMessage = error.error.non_field_errors.join("\r\n");
          } else {
            this.errorMessage = error.error.toString();
          }
        }
        this.cdr.detectChanges();
      }});
    } else {
      this.submitButtonDisabled = false;
      this.dataShare.setLoaderState({ loading: false });
      this.loginForm.controls['re_password'].setErrors({"customError": "Password doesn't match"});
      this.cdr.detectChanges();
    }
  }

  submitForgotPassword(data: any) {
    this.service.postRequestRestPassword(data).subscribe({ next: result => {
      this.submitButtonDisabled = false;
      this.forgotPasswordSuccess = true;
      this.dataShare.setLoaderState({ loading: false });
      this.cdr.detectChanges();
    }, error: error => {
      this.submitButtonDisabled = false;
      this.dataShare.setLoaderState({ loading: false });
      this.errorMessage = error.toString();
      this.cdr.detectChanges();
    }});
  }

  login(data: any) {
    data = Object.assign({}, data, environment.test_user);
    this.authService.login(data).subscribe({ next: result => {
      this.authService.setUserAfterLogin();
    }, error: error => {
      this.dataShare.setLoaderState({ loading: false });
      this.submitButtonDisabled = false;
      if ('error_description' in error.error) {
        this.errorMessage = error.error['error_description'];
      }
      this.cdr.detectChanges();
      this.mixpanelService.loginError(error.error['error_description'] ? error.error['error_description'] : '');
    }});
  }

  loginMFAStep1(data: any, resendCode = false) {
    if (resendCode) {
      data['username'] = this.userName;
      data['password'] = this.password;
    }
    data = Object.assign({}, data, environment.test_user);
    this.userName = data['username'];
    this.password = data['password'];
    this.authService.loginMFAStep1(data).subscribe({ next: result => {
      this.dataShare.setLoaderState({ loading: false });
      this.ephemeralToken = result.ephemeral_token;
      this.createMFAOTPForm();
      if (resendCode) {
        this.successMessage = "OTP re-sent to email successfully."
      } else {
        this.mfaOTPPage = true;
        this.submitButtonDisabled = false;
      }
      this.cdr.detectChanges();
    }, error: error => {
      this.submitButtonDisabled = false;
      this.dataShare.setLoaderState({ loading: false });
      if (error.status == 400 && error.error?.non_field_errors) {
        this.errorMessage = "The username or password entered is incorrect.";
      }
      this.cdr.detectChanges();
      this.mixpanelService.loginError(error.error['error_description'] ? error.error['error_description'] : '');
    }});
  }

  loginMFAStep2(data: any) {
    data.username = this.userName;
    data.ephemeral_token = this.ephemeralToken;
    this.authService.loginMFAStep2(data).subscribe({ next: result => {
      this.authService.setUserAfterLogin();
    }, error: error => {
      this.submitButtonDisabled = false;
      this.dataShare.setLoaderState({ loading: false });
      if (error.status == 400 && 'non_field_errors' in error.error) {
        this.errorMessage = "Incorrect code.";
      }
      this.mixpanelService.loginError(error.error['error_description'] ? error.error['error_description'] : '');
      this.cdr.detectChanges();
    }});
  }

  resendCode() {
    this.errorMessage = null;
    this.successMessage = null;
    this.dataShare.setLoaderState({ loading: true, loaderSize: 5 });
    this.loginMFAStep1({}, true);
  }

  getClientBase() {
    this.client = this.startUpService.startupData;
    this.mfaEnabled = this.client ? this.client['enable_two_factor_authentication'] : false;
    
    if (localStorage.getItem('currentUser') && this.userService.userProfileDetails?.landing_page) {
      this.router.navigateByUrl(this.userService.userProfileDetails.landing_page);
    } else {
      window.location.replace(this.client.one_login_auth_code_url); 
      if (this.client['enable_google_sso']) {
        this.loginWithSSO('google');
      }
      if (this.client['enable_onelogin_sso']) {
        this.loginWithSSO('onelogin');
      }
    }
  }

  loginWithSSO(provider: string) {
    this.dataShare.setLoaderState({ loading: true, loaderSize: 5 });
    switch(provider) {
      case 'google':
        this.service.getBaseURL(this.config.googleSSOLoginStep1).subscribe(result => {
          window.location = result.link;
        });
        break;
      case 'onelogin':
        window.location.replace(this.client.one_login_auth_code_url); 
        break;
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyPress(event: KeyboardEvent) {
    if (event.key == 'Enter') {
      this.submitForm++;
    }
  }
}
