/* Testing Modules */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { throwError, of } from 'rxjs';

/* Imports */
import { AngularFireModule } from '@angular/fire';
import { environment } from '../../environments/environment';
import { ReactiveFormsModule } from '@angular/forms';
import { FormatTimePipe } from '../_pipes/formatTime/format-time.pipe';
import { AppConfig } from '../app.config';

/* Services */
import { AuthenticationService } from '../_services/authentication.service';
import { MessagingService } from '../_services/messaging.service';
import { DataShareService } from '../_services/dataShare.service';
import { NotificationShare } from '../_services/notitificationShare.service';
import { HttpClientService } from '../_services/http-client.service';
import { CacheService } from '../_services/cache.service';
import { PageComponentActionsService } from '../_services/pageConfig.service';
import { FieldControlService } from '../shared-module/custom-forms/_service/field-control.service';
import { PrefrencesService } from '../_services/preferences.service';
import { StartupService } from '../_services/startUp.service';

import { LoginComponent } from './login.component';
import { ApiService } from '../_services/api.service';
import { MixpanelService } from '../_services/mixpanel.service';

describe('LoginComponent', () => {
  let component: LoginComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule.withRoutes(
          [{ path: 'login', component: LoginComponent }]
        ),
        ReactiveFormsModule,
        AngularFireModule.initializeApp(environment.firebase),
      ],
      providers: [
        LoginComponent,
        AuthenticationService,
        AppConfig,
        MessagingService,
        DataShareService,
        NotificationShare,
        HttpClientService,
        CacheService,
        PageComponentActionsService,
        FieldControlService,
        FormatTimePipe,
        PrefrencesService,
        StartupService
      ]
    })
    component = TestBed.inject(LoginComponent);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });



  describe('createLoginForm', () => {
    beforeEach(() => {
      component.createLoginForm();
    });

    it('should set errorMessage to null', () => {
      expect(component.errorMessage).toBeNull();
    })

    it('shoud set successMessage to null', () => {
      expect(component.successMessage).toBeNull();
    })

    it('should set forgotPassword to be false', () => {
      expect(component.forgotPassword).toBeFalse();
    })

    it('should set resetPassword to be false', () => {
      expect(component.resetPassword).toBeFalse();
    })

    it('should set forgotPasswordSuccess to be false', () => {
      expect(component.forgotPasswordSuccess).toBeFalse();
    })

    it('should set resetPasswordSuccess to be false', () => {
      expect(component.resetPasswordSuccess).toBeFalse();
    })

    it('should set mfaOTPPage to be false', () => {
      expect(component.mfaOTPPage).toBeFalse();
    })

    it('should set buttonText to be Login', () => {
      expect(component.buttonText).toEqual('Login');
    })
  });

  describe('createForgotForm', () => {
    beforeEach(() => {
      component.createForgotForm();
    });

    it('should set errorMessage to null', () => {
      expect(component.errorMessage).toBeNull();
    })

    it('shoud set successMessage to null', () => {
      expect(component.successMessage).toBeNull();
    })

    it('should set forgotPassword to be true', () => {
      expect(component.forgotPassword).toBeTrue();
    })

    it('should set resetPassword to be false', () => {
      expect(component.resetPassword).toBeFalse();
    })

    it('should set resetPasswordSuccess to be false', () => {
      expect(component.resetPasswordSuccess).toBeFalse();
    })

    it('should set mfaOTPPage to be false', () => {
      expect(component.mfaOTPPage).toBeFalse();
    })

    it('should set buttonText to be Send reset link', () => {
      expect(component.buttonText).toEqual('Send reset link');
    })
  });

  describe('createResetPasswordForm', () => {
    beforeEach(() => {
      component.createResetPasswordForm();
    });

    it('should set errorMessage to null', () => {
      expect(component.errorMessage).toBeNull();
    })

    it('shoud set successMessage to null', () => {
      expect(component.successMessage).toBeNull();
    })

    it('should set resetPassword to be true', () => {
      expect(component.resetPassword).toBeTrue();
    })

    it('should set resetPasswordSuccess to be false', () => {
      expect(component.resetPasswordSuccess).toBeFalse();
    })

    it('should set mfaOTPPage to be false', () => {
      expect(component.mfaOTPPage).toBeFalse();
    })

    it('should set buttonText to be Reset Password', () => {
      expect(component.buttonText).toEqual('Reset Password');
    })
  });

  describe('createMFAOTPForm', () => {
    beforeEach(() => {
      component.createMFAOTPForm();
    });

    it('should set errorMessage to null', () => {
      expect(component.errorMessage).toBeNull();
    })

    it('shoud set successMessage to null', () => {
      expect(component.successMessage).toBeNull();
    })

    it('shoud set forgotPassword to false', () => {
      expect(component.forgotPassword).toBeFalse();
    })

    it('should set resetPassword to be false', () => {
      expect(component.resetPassword).toBeFalse();
    })

    it('should set forgotPasswordSuccess to be false', () => {
      expect(component.forgotPasswordSuccess).toBeFalse();
    })

    it('should set resetPasswordSuccess to be false', () => {
      expect(component.resetPasswordSuccess).toBeFalse();
    })

    it('should set mfaOTPPage to be true', () => {
      expect(component.mfaOTPPage).toBeTrue();
    })

    it('should set buttonText to be Verify', () => {
      expect(component.buttonText).toEqual('Verify');
    })
  });

  describe('submit', () => {
    beforeEach(() => {
      component.createLoginForm();
      component.loginForm.clearValidators();
      component.loginForm.updateValueAndValidity();
      component.submit();
    })

    it('should set submitButtonDisabled to true', () => {
      expect(component.submitButtonDisabled).toBeTrue();
    })

    it('should set errorMessage to null', () => {
      expect(component.errorMessage).toBeNull();
    })

    it('shoud set successMessage to null', () => {
      expect(component.successMessage).toBeNull();
    })

    it('should call submitForgotPassword if forgotPassword is true', () => {
      const submitForgotPasswordSpy = spyOn(component, 'submitForgotPassword').and.callThrough();
      component.forgotPassword = true;
      component.submit();
      expect(submitForgotPasswordSpy).toHaveBeenCalled();
    })

    it('should call submitResetPassword if resetPassword is true', () => {
      const submitResetPasswordSpy = spyOn(component, 'submitResetPassword').and.callThrough();
      component.resetPassword = true;
      component.submit();
      expect(submitResetPasswordSpy).toHaveBeenCalled();
    })

    it('should call loginMFAStep2', () => {
      const mfaEnabledSpy = spyOn(component, 'loginMFAStep2').and.callThrough();
      component.mfaEnabled = true;
      component.mfaOTPPage = true;
      component.submit();
      expect(mfaEnabledSpy).toHaveBeenCalled();
    })

    it('should call loginMFAStep1', () => {
      const mfaEnabledSpy = spyOn(component, 'loginMFAStep1').and.callThrough();
      component.mfaEnabled = true;
      component.submit();
      expect(mfaEnabledSpy).toHaveBeenCalled();
    })

    it('should call login method', () => {
      const loginSpy = spyOn(component, 'login');
      component.forgotPassword = false;
      component.submit();
      expect(loginSpy).toHaveBeenCalled();
    })
  })

  describe('resendCode', () => {
    let loginMFAStep1Spy;
    beforeEach(() => {
      loginMFAStep1Spy = spyOn(component, 'loginMFAStep1');
      component.createMFAOTPForm();
      component.resendCode();
    })
    it('should set errorMessage to null', () => {
      expect(component.errorMessage).toBeNull();
    });
    it('should set successMessage to null', () => {
      expect(component.successMessage).toBeNull();
    });
    it('should call loginMFAStep1 with true', () => {
      expect(loginMFAStep1Spy).toHaveBeenCalledWith(true);
    });
  })

  describe('login success case and API success', () => {
    let authService: AuthenticationService;
    let authServiceSpy;
    let setUserAfterLoginSpy;
    const response = {}

    beforeEach(() => {
      authService = TestBed.inject(AuthenticationService);
      component.createLoginForm();
      component.loginForm.setValue({
        username: 'user@voiro.com',
        password: 'password123'
      });
      component.loginForm.updateValueAndValidity();
      authServiceSpy = spyOn(authService, 'login').and.returnValue(of(response));
      setUserAfterLoginSpy = spyOn(component, 'setUserAfterLogin');
      component.login();
    })
    it('should check case where login form is valid', () => {
      expect(setUserAfterLoginSpy).toHaveBeenCalled();
    })
  })

  describe('login success case and API error', () => {
    let authService: AuthenticationService;
    let mixpanelService: MixpanelService;

    let authServiceSpy;
    let mixpanelServiceSpy;

    const error = {
      error: {
        error_description: 'There was an error'
      }
    }

    beforeEach(() => {
      authService = TestBed.inject(AuthenticationService);
      mixpanelService = TestBed.inject(MixpanelService);

      component.createLoginForm();
      component.loginForm.setValue({
        username: 'user@voiro.com',
        password: 'password123'
      });
      component.loginForm.updateValueAndValidity();
      authServiceSpy = spyOn(authService, 'login').and.returnValue(throwError(error));
      mixpanelServiceSpy = spyOn(mixpanelService, 'loginError').and.callFake(() => of(error.error['error_description']));
      component.login();
    })
    it('should check case where login form is valid but API fails', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.errorMessage).toEqual(error.error.error_description);
    })
  })

  describe('login form invalid case', () => {
    let routerSpy;

    beforeEach(() => {
      component.createLoginForm();
      component.loginForm.updateValueAndValidity();
      routerSpy = spyOn(component.router, 'navigate').and.returnValue(Promise.resolve(true));
      component.login();
    })
    it('should navigate to login page', () => {
      expect(routerSpy).toHaveBeenCalledWith(['/login']);
    })
  })

  describe('submitForgotPassword success and API success', () => {
    let service: ApiService;
    let serviceSpy;
    const response = {}

    beforeEach(() => {
      service = TestBed.inject(ApiService);
      component.createLoginForm();
      component.loginForm.setValue({
        username: 'user@voiro.com',
        password: 'password123'
      });
      component.loginForm.updateValueAndValidity();
      serviceSpy = spyOn(service, 'postRequestRestPassword').and.returnValue(of(response));
      component.submitForgotPassword();
    })
    it('should handle the result and disable inputs', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.forgotPasswordSuccess).toBeTrue();
    })
  })

  describe('submitForgotPassword success and API error', () => {
    let service: ApiService;
    const error = 'Error';

    beforeEach(() => {
      service = TestBed.inject(ApiService);
      component.createLoginForm();
      component.loginForm.setValue({
        username: 'user@voiro.com',
        password: 'password123'
      });
      component.loginForm.updateValueAndValidity();
      spyOn(service, 'postRequestRestPassword').and.returnValue(throwError(error));
      component.submitForgotPassword();
    })
    it('should handle the result and disable inputs', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.errorMessage).toEqual(error);
    })
  })

  describe('setUserAfterLogin', () => {
    let service: ApiService;
    let mixpanelService: MixpanelService;
    let messagingService: MessagingService;

    const response = {};

    beforeEach(() => {
      service = TestBed.inject(ApiService);
      mixpanelService = TestBed.inject(MixpanelService);
      messagingService = TestBed.inject(MessagingService);
      spyOn(service, 'getBaseURL').and.returnValue(of(response));
      spyOn(mixpanelService, 'addSuperProperties')
      spyOn(mixpanelService, 'loggedIn');
      spyOn(messagingService, 'requestPermission');
      spyOn(messagingService, 'receiveMessage');
      spyOn(component.router, 'navigateByUrl');
      component.setUserAfterLogin();
    })

    it('sets user after calling the API', () => {
      expect(mixpanelService.addSuperProperties).toHaveBeenCalled();
      expect(mixpanelService.loggedIn).toHaveBeenCalled();
      expect(messagingService.requestPermission).toHaveBeenCalled();
      expect(messagingService.receiveMessage).toHaveBeenCalled();
      expect(component.router.navigateByUrl).toHaveBeenCalledWith(component.returnUrl);
      expect(component.submitButtonDisabled).toBeFalse();
    })
  })

  describe('getClientBase MFA Enabled Case', () => {
    let startUpService: StartupService;
    const response = {
      'client_id': '1',
      'client_logo': 'logo',
      'enable_two_factor_authentication': true
    };

    beforeEach(() => {
      startUpService = TestBed.inject(StartupService);
      spyOnProperty(startUpService, 'startupData', 'get').and.returnValue(response);
      component.getClientBase();
    })

    it('handles the case where the client has MFA enabled', () => {
      expect(component.client).toEqual(response);
      expect(component.mfaEnabled).toBeTrue();
    })
  })

  describe('getClientBase MFA Disabled Case', () => {
    let startUpService: StartupService;
    const response = null;

    beforeEach(() => {
      startUpService = TestBed.inject(StartupService);
      spyOnProperty(startUpService, 'startupData', 'get').and.returnValue(response);
      component.getClientBase();
    })

    it('handles the case where the client has MFA disabled', () => {
      expect(component.client).toEqual(response);
      expect(component.mfaEnabled).toBeFalse();
    })
  })

  describe('submitResetPassword success and API success', () => {
    let service: ApiService;
    const response = { 'message': 'Success' };

    beforeEach(() => {
      service = TestBed.inject(ApiService);
      component.createResetPasswordForm();
      component.loginForm.setValue({
        password: 'password123',
        re_password: 'password123'
      });
      component.loginForm.updateValueAndValidity();
      spyOn(service, 'postRestPassword').and.returnValue(of(response));
      component.submitResetPassword();
    })
    it('should handle the result and set variables correctly', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.forgotPasswordSuccess).toBeTrue();
      expect(component.successMessage).toEqual(response.message);
      expect(component.errorMessage).toEqual('');
      expect(component.resetPasswordSuccess).toBeTrue();
    })
  })

  describe('submitResetPassword success and API failure and non-field-errors is array', () => {
    let service: ApiService;
    const error = {
      error: {
        non_field_errors: ['some error 1\nsome error 2']
      }
    };

    beforeEach(() => {
      service = TestBed.inject(ApiService);
      component.createResetPasswordForm();
      component.loginForm.setValue({
        password: 'password123',
        re_password: 'password123'
      });
      component.loginForm.updateValueAndValidity();
      spyOn(service, 'postRestPassword').and.returnValue(throwError(error));
      component.submitResetPassword();
    })
    it('should handle the result and set variables correctly', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.errorMessage).toEqual(error.error.non_field_errors.join("\r\n"));
    })
  })

  describe('submitResetPassword success and API failure and errors is string', () => {
    let service: ApiService;
    const error = {
      error: 'some error'
    };

    beforeEach(() => {
      service = TestBed.inject(ApiService);
      component.createResetPasswordForm();
      component.loginForm.setValue({
        password: 'password123',
        re_password: 'password123'
      });
      component.loginForm.updateValueAndValidity();
      spyOn(service, 'postRestPassword').and.returnValue(throwError(error));
      component.submitResetPassword();
    })
    it('should handle the result and set variables correctly', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.errorMessage).toEqual(error.error);
    })
  })

  describe('submitResetPassword failure', () => {
    let service: ApiService;

    beforeEach(() => {
      service = TestBed.inject(ApiService);
      component.createResetPasswordForm();
      component.loginForm.setValue({
        password: 'password123',
        re_password: 'password1234'
      });
      component.loginForm.updateValueAndValidity();
      component.submitResetPassword();
    })
    it('should handle the result and set variables correctly', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.loginForm.get('re_password').errors).toEqual({ "customError": "Password doesn't match" });
    })
  })

  describe('loginMFAStep1 and form valid', () => {
    let authService: AuthenticationService;
    let mfaOTPFormSpy;

    const response = { 'ephemeral_token': 'token' };

    beforeEach(() => {
      authService = TestBed.inject(AuthenticationService);
      component.createLoginForm();
      component.loginForm.setValue({
        username: 'user@voiro.com',
        password: 'password123',
      });
      component.loginForm.updateValueAndValidity();
      spyOn(authService, 'loginMFAStep1').and.returnValue(of(response));
      mfaOTPFormSpy = spyOn(component, 'createMFAOTPForm');
      component.loginMFAStep1();
    })
    it('should handle the result and set variables correctly', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.mfaOTPPage).toBeTrue();
      expect(component.ephemeralToken).toEqual(response.ephemeral_token);
      expect(mfaOTPFormSpy).toHaveBeenCalled();
    })
  })

  describe('loginMFAStep1 and resend code', () => {
    let authService: AuthenticationService;
    let mfaOTPFormSpy;

    const response = { 'ephemeral_token': 'token' };

    beforeEach(() => {
      authService = TestBed.inject(AuthenticationService);
      component.createLoginForm();
      component.loginForm.setValue({
        username: 'user@voiro.com',
        password: 'password123',
      });
      component.loginForm.updateValueAndValidity();
      spyOn(authService, 'loginMFAStep1').and.returnValue(of(response));
      mfaOTPFormSpy = spyOn(component, 'createMFAOTPForm');
      component.loginMFAStep1(true);
    })
    it('should handle the result and set variables correctly', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.mfaOTPPage).toBeTrue();
      expect(component.ephemeralToken).toEqual(response.ephemeral_token);
      expect(mfaOTPFormSpy).toHaveBeenCalled();
      expect(component.successMessage).toEqual('OTP re-sent to email successfully.');
    })
  })

  describe('loginMFAStep1 and form valid and API error', () => {
    let authService: AuthenticationService;
    let mixpanelService: MixpanelService;

    let mixpanelServiceSpy;

    const error = {
      status: 400,
      error: {
        error_description: 'MFA Error',
        non_field_errors: ['some error 1\nsome error 2']
      }
    };

    beforeEach(() => {
      authService = TestBed.inject(AuthenticationService);
      mixpanelService = TestBed.inject(MixpanelService);
      component.createLoginForm();
      component.loginForm.setValue({
        username: 'user@voiro.com',
        password: 'password123',
      });
      component.loginForm.updateValueAndValidity();
      spyOn(authService, 'loginMFAStep1').and.returnValue(throwError(error));
      mixpanelServiceSpy = spyOn(mixpanelService, 'loginError');
      component.loginMFAStep1();
    })
    it('should handle the result and set variables correctly', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.errorMessage).toEqual('The username or password entered is incorrect.');
      expect(mixpanelServiceSpy).toHaveBeenCalledWith(error.error.error_description);
    })
  })

  describe('loginMFAStep2 and form valid and API success', () => {
    let authService: AuthenticationService;
    let setUserAfterLoginSpy;

    const response = {};

    beforeEach(() => {
      authService = TestBed.inject(AuthenticationService);
      component.createMFAOTPForm();
      component.loginForm.setValue({
        code: '123456'
      });
      component.loginForm.updateValueAndValidity();
      spyOn(authService, 'loginMFAStep2').and.returnValue(of(response));
      setUserAfterLoginSpy = spyOn(component, 'setUserAfterLogin');
      component.loginMFAStep2();
    })
    it('should handle the result and set variables correctly', () => {
      expect(setUserAfterLoginSpy).toHaveBeenCalled();
    })
  })

  describe('loginMFAStep2 and form valid and API error', () => {
    let authService: AuthenticationService;
    let mixpanelService: MixpanelService;

    let mixpanelServiceSpy;

    const error = {
      status: 400,
      error: {
        error_description: 'MFA Error',
        non_field_errors: ['some error 1\nsome error 2']
      }
    };

    beforeEach(() => {
      authService = TestBed.inject(AuthenticationService);
      mixpanelService = TestBed.inject(MixpanelService);
      component.createMFAOTPForm();
      component.loginForm.setValue({
        code: '123456'
      });
      component.loginForm.updateValueAndValidity();
      spyOn(authService, 'loginMFAStep2').and.returnValue(throwError(error));
      mixpanelServiceSpy = spyOn(mixpanelService, 'loginError');
      component.loginMFAStep2();
    })
    it('should handle the result and set variables correctly', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.errorMessage).toEqual('Incorrect code.');
      expect(mixpanelServiceSpy).toHaveBeenCalledWith(error.error.error_description);
    })
  })

  describe('loginMFAStep2 and form invalid', () => {
    let routerSpy;

    beforeEach(() => {
      component.createMFAOTPForm();
      component.loginForm.updateValueAndValidity();
      routerSpy = spyOn(component.router, 'navigate').and.returnValue(Promise.resolve(true));
      component.loginMFAStep2();
    })
    it('should navigate to login page', () => {
      expect(routerSpy).toHaveBeenCalledWith(['/login']);
    })
  })
});