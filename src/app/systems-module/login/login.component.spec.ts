/* Testing Modules */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Observable, of, throwError } from 'rxjs';

/* Imports */
import { AngularFireModule } from '@angular/fire/compat';
import { environment } from '../../../environments/environment';
import { ReactiveFormsModule, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { FormatTimePipe } from '../../_pipes/formatTime/format-time.pipe';
import { AppConfig } from '../../app.config';

/* Services */
import { AuthenticationService } from '../../_services/authentication.service';
import { MessagingService } from '../../_services/messaging.service';
import { DataShareService } from '../../_services/dataShare.service';
import { NotificationShare } from '../../_services/notitificationShare.service';
import { HttpClientService } from '../../_services/http-client.service';
import { CacheService } from '../../_services/cache.service';
import { PageComponentActionsService } from '../../_services/pageConfig.service';
import { FieldControlService } from '../../shared-module/custom-forms/_service/field-control.service';
import { PrefrencesService } from '../../_services/preferences.service';
import { StartupService } from '../../_services/startUp.service';
import { ApiService } from '../../_services/api.service';
import { MixpanelService } from '../../_services/mixpanel.service';
import { UserService } from 'src/app/_services/user.service';
import { ChangeDetectorRef } from '@angular/core';

import { LoginComponent } from './login.component';
import { ActivatedRoute } from '@angular/router';

describe('LoginComponent', () => {
  let component: LoginComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule.withRoutes(
          [{ path: 'systems/login', component: LoginComponent }]
        ),
        ReactiveFormsModule,
        AngularFireModule.initializeApp(environment.firebase)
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
        StartupService,
        UserService,
        ChangeDetectorRef
      ]
    })
    component = TestBed.inject(LoginComponent);
    component.cdr = TestBed.inject(ChangeDetectorRef);
    component.cdr.detectChanges = () => { };
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it ('should set all variables correctly', () => {
      const getClientBase = spyOn(component, 'getClientBase').and.callThrough();
      component.ngOnInit();
      expect(getClientBase).toHaveBeenCalled();
    });
  });

  describe('ngOnInit reset', () => {
    let route: ActivatedRoute;

    beforeEach(() => {
      route = TestBed.inject(ActivatedRoute);
      route.params = of({ uidb36: 'uidb36', key: 'key' });
    })

    it ('should set all variables correctly', () => {
      const createResetPasswordForm = spyOn(component, 'createResetPasswordForm').and.callThrough();
      component.ngOnInit();
      expect(component.uidb36).toBe('uidb36');
      expect(component.key).toBe('key');
      expect(component.resetPassword).toBe(true);
      expect(createResetPasswordForm).toHaveBeenCalled();
    });
  });

  describe('createLoginForm', () => {
    beforeEach(() => {
      component.createLoginForm();
    });

    it('should create and set variables correctly', () => {
      expect(component.errorMessage).toBeNull();
      expect(component.successMessage).toBeNull();
      expect(component.forgotPassword).toBeFalse();
      expect(component.resetPassword).toBeFalse();
      expect(component.forgotPasswordSuccess).toBeFalse();
      expect(component.resetPasswordSuccess).toBeFalse();
      expect(component.mfaOTPPage).toBeFalse();
      expect(component.buttonText).toEqual('Login');
    })
  });

  describe('createForgotForm', () => {
    beforeEach(() => {
      component.createForgotForm();
    });

    it('should create and set variables correctly', () => {
      expect(component.errorMessage).toBeNull();
      expect(component.successMessage).toBeNull();
      expect(component.forgotPassword).toBeTrue();
      expect(component.resetPassword).toBeFalse();
      expect(component.resetPasswordSuccess).toBeFalse();
      expect(component.mfaOTPPage).toBeFalse();
      expect(component.buttonText).toEqual('Send reset link');
    })
  });

  describe('createResetPasswordForm', () => {
    beforeEach(() => {
      component.createResetPasswordForm();
    });

    it('should create and set variables correctly', () => {
      expect(component.errorMessage).toBeNull();
      expect(component.successMessage).toBeNull();
      expect(component.resetPassword).toBeTrue();
      expect(component.resetPasswordSuccess).toBeFalse();
      expect(component.mfaOTPPage).toBeFalse();
      expect(component.buttonText).toEqual('Reset Password');
    })
  });

  describe('createMFAOTPForm', () => {
    beforeEach(() => {
      component.createMFAOTPForm();
    });

    it('should create and set variables correctly', () => {
      expect(component.errorMessage).toBeNull();
      expect(component.successMessage).toBeNull();
      expect(component.forgotPassword).toBeFalse();
      expect(component.resetPassword).toBeFalse();
      expect(component.forgotPasswordSuccess).toBeFalse();
      expect(component.resetPasswordSuccess).toBeFalse();
      expect(component.mfaOTPPage).toBeTrue();
      expect(component.buttonText).toEqual('Verify');
    })
  });

  describe('submit', () => {
    beforeEach(() => {
      component.createLoginForm();
      component.submit({
        username: 'user@voiro.com',
        password: 'password123'
      });
    })

    it('should set submitButtonDisabled to true', () => {
      expect(component.submitButtonDisabled).toBeTrue();
    })

    it('should set errorMessage to null', () => {
      expect(component.errorMessage).toBeNull();
    })

    it('should set successMessage to null', () => {
      expect(component.successMessage).toBeNull();
    })

    it('should call submitForgotPassword if forgotPassword is true', () => {
      const submitForgotPasswordSpy = spyOn(component, 'submitForgotPassword').and.callThrough();
      component.forgotPassword = true;
      component.submit({
        username: 'user@voiro.com',
        password: 'password123'
      });
      expect(submitForgotPasswordSpy).toHaveBeenCalled();
    })

    it('should call submitResetPassword if resetPassword is true', () => {
      const submitResetPasswordSpy = spyOn(component, 'submitResetPassword').and.callThrough();
      component.resetPassword = true;
      component.loginForm = new UntypedFormGroup({ re_password: new UntypedFormControl });
      component.submit({
        username: 'user@voiro.com',
        password: 'password123'
      });
      expect(submitResetPasswordSpy).toHaveBeenCalled();
    })

    it('should call loginMFAStep2', () => {
      const mfaEnabledSpy = spyOn(component, 'loginMFAStep2').and.callThrough();
      component.mfaEnabled = true;
      component.mfaOTPPage = true;
      component.submit({
        username: 'user@voiro.com',
        password: 'password123'
      });
      expect(mfaEnabledSpy).toHaveBeenCalled();
    })

    it('should call loginMFAStep1', () => {
      const mfaEnabledSpy = spyOn(component, 'loginMFAStep1').and.callThrough();
      component.mfaEnabled = true;
      component.submit({
        username: 'user@voiro.com',
        password: 'password123'
      });
      expect(mfaEnabledSpy).toHaveBeenCalled();
    })

    it('should call login method', () => {
      const loginSpy = spyOn(component, 'login');
      component.forgotPassword = false;
      component.submit({
        username: 'user@voiro.com',
        password: 'password123'
      });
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

    it ('should call resendCode properly', () => {
      expect(component.errorMessage).toBeNull();
      expect(component.successMessage).toBeNull();
      expect(loginMFAStep1Spy).toHaveBeenCalledWith({}, true);
    })
  })

  describe('login success case and API success', () => {
    let authService: AuthenticationService;
    let authServiceSpy;
    let setUserAfterLoginSpy;
    
    const response = {};

    beforeEach(() => {
      authService = TestBed.inject(AuthenticationService);
      component.createLoginForm();
      authServiceSpy = spyOn(authService, 'login').and.returnValue(of(response) as any);
      setUserAfterLoginSpy = spyOn(component, 'setUserAfterLogin');
      component.login({
        username: 'user@voiro.com',
        password: 'password123'
      });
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
      authServiceSpy = spyOn(authService, 'login').and.returnValue(throwError(() => error));
      mixpanelServiceSpy = spyOn(mixpanelService, 'loginError').and.callFake(() => of(error.error['error_description']));
      component.login({
        username: 'user@voiro.com',
        password: 'password123'
      });
    })

    it('should check case where login form is valid but API fails', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.errorMessage).toEqual(error.error.error_description);
    })
  })

  describe('login success case and API error', () => {
    let authService: AuthenticationService;
    let mixpanelService: MixpanelService;

    let authServiceSpy;
    let mixpanelServiceSpy;

    const error = {
      error: {}
    }

    beforeEach(() => {
      authService = TestBed.inject(AuthenticationService);
      mixpanelService = TestBed.inject(MixpanelService);
      component.createLoginForm();
      authServiceSpy = spyOn(authService, 'login').and.returnValue(throwError(() => error));
      mixpanelServiceSpy = spyOn(mixpanelService, 'loginError');
      component.login({
        username: 'user@voiro.com',
        password: 'password123'
      });
    })

    it('should check case where login form is valid but API fails', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(mixpanelServiceSpy).toHaveBeenCalledWith('');
    })
  })

  describe('submitForgotPassword success and API success', () => {
    let service: ApiService;
    let serviceSpy;
    const response = {}

    beforeEach(() => {
      service = TestBed.inject(ApiService);
      component.createForgotForm();
      serviceSpy = spyOn(service, 'postRequestRestPassword').and.returnValue(of(response));
      component.submitForgotPassword({
        username: 'user@voiro.com',
        password: 'password123'
      });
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
      component.createForgotForm();
      spyOn(service, 'postRequestRestPassword').and.returnValue(throwError(() => error));
      component.submitForgotPassword({
        username: 'user@voiro.com',
        password: 'password123'
      });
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
    let userService: UserService;

    const response = {};

    beforeEach(() => {
      service = TestBed.inject(ApiService);
      mixpanelService = TestBed.inject(MixpanelService);
      messagingService = TestBed.inject(MessagingService);
      userService = TestBed.inject(UserService);
      spyOn(service, 'getBaseURL').and.returnValue(of(response));
      spyOn(userService, 'load').and.returnValue(of(response));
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
      spyOn(service, 'postRestPassword').and.returnValue(of(response));
      component.submitResetPassword({
        password: 'password123',
        re_password: 'password123'
      });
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
        non_field_errors: ['some error 1', 'some error 2']
      }
    };

    beforeEach(() => {
      service = TestBed.inject(ApiService);
      component.createResetPasswordForm();
      spyOn(service, 'postRestPassword').and.returnValue(throwError(() => error));
      component.submitResetPassword({
        password: 'password123',
        re_password: 'password123'
      });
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
      spyOn(service, 'postRestPassword').and.returnValue(throwError(() => error));
      component.submitResetPassword({
        password: 'password123',
        re_password: 'password123'
      });
    })

    it('should handle the result and set variables correctly', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.errorMessage).toEqual(error.error);
    })
  })

  describe('submitResetPassword failure', () => {
    beforeEach(() => {
      component.createResetPasswordForm();
      component.submitForm++;
      component.loginForm = new UntypedFormGroup({ re_password: new UntypedFormControl() });
      component.loginForm.controls.re_password.setErrors({ "customError": "Password doesn't match" });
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
      spyOn(authService, 'loginMFAStep1').and.returnValue(of(response));
      mfaOTPFormSpy = spyOn(component, 'createMFAOTPForm');
      component.loginMFAStep1({
        username: 'user@voiro.com',
        password: 'password123',
      });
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
      spyOn(authService, 'loginMFAStep1').and.returnValue(of(response));
      mfaOTPFormSpy = spyOn(component, 'createMFAOTPForm');
      component.loginMFAStep1({
        username: 'user@voiro.com',
        password: 'password123',
      }, true);
    })

    it('should handle the result and set variables correctly', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.mfaOTPPage).toBeFalse();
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
        non_field_errors: ['some error 1', 'some error 2']
      }
    };

    beforeEach(() => {
      authService = TestBed.inject(AuthenticationService);
      mixpanelService = TestBed.inject(MixpanelService);
      component.createLoginForm();
      spyOn(authService, 'loginMFAStep1').and.returnValue(throwError(() => error));
      mixpanelServiceSpy = spyOn(mixpanelService, 'loginError');
      component.loginMFAStep1({
        username: 'user@voiro.com',
        password: 'password123',
      });
    })

    it('should handle the result and set variables correctly', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.errorMessage).toEqual('The username or password entered is incorrect.');
      expect(mixpanelServiceSpy).toHaveBeenCalledWith(error.error.error_description);
    })
  })

  describe('loginMFAStep1 and form valid and API error', () => {
    let authService: AuthenticationService;
    let mixpanelService: MixpanelService;

    let mixpanelServiceSpy;

    const error = {
      status: 400,
      error: {
        non_field_errors: ['some error 1', 'some error 2']
      }
    };

    beforeEach(() => {
      authService = TestBed.inject(AuthenticationService);
      mixpanelService = TestBed.inject(MixpanelService);
      component.createLoginForm();
      spyOn(authService, 'loginMFAStep1').and.returnValue(throwError(() => error));
      mixpanelServiceSpy = spyOn(mixpanelService, 'loginError');
      component.loginMFAStep1({
        username: 'user@voiro.com',
        password: 'password123',
      });
    })

    it('should handle the result and set variables correctly', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.errorMessage).toEqual('The username or password entered is incorrect.');
      expect(mixpanelServiceSpy).toHaveBeenCalledWith('');
    })
  })

  describe('loginMFAStep2 and form valid and API success', () => {
    let authService: AuthenticationService;
    let setUserAfterLoginSpy;

    const response = {};

    beforeEach(() => {
      authService = TestBed.inject(AuthenticationService);
      component.createMFAOTPForm();
      spyOn(authService, 'loginMFAStep2').and.returnValue(of(response) as any);
      setUserAfterLoginSpy = spyOn(component, 'setUserAfterLogin');
      component.loginMFAStep2({
        code: '123456'
      });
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
        non_field_errors: ['some error 1', 'some error 2']
      }
    };

    beforeEach(() => {
      authService = TestBed.inject(AuthenticationService);
      mixpanelService = TestBed.inject(MixpanelService);
      component.createMFAOTPForm();
      spyOn(authService, 'loginMFAStep2').and.returnValue(throwError(() => error));
      mixpanelServiceSpy = spyOn(mixpanelService, 'loginError');
      component.loginMFAStep2({
        code: '123456'
      });
    })
    it('should handle the result and set variables correctly', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.errorMessage).toEqual('Incorrect code.');
      expect(mixpanelServiceSpy).toHaveBeenCalledWith(error.error.error_description);
    })
  })

  describe('loginMFAStep2 and form valid and API error', () => {
    let authService: AuthenticationService;
    let mixpanelService: MixpanelService;

    let mixpanelServiceSpy;

    const error = {
      status: 400,
      error: {
        non_field_errors: ['some error 1', 'some error 2']
      }
    };

    beforeEach(() => {
      authService = TestBed.inject(AuthenticationService);
      mixpanelService = TestBed.inject(MixpanelService);
      component.createMFAOTPForm();
      spyOn(authService, 'loginMFAStep2').and.returnValue(throwError(() => error));
      mixpanelServiceSpy = spyOn(mixpanelService, 'loginError');
      component.loginMFAStep2({
        code: '123456'
      });
    })
    it('should handle the result and set variables correctly', () => {
      expect(component.submitButtonDisabled).toBeFalse();
      expect(component.errorMessage).toEqual('Incorrect code.');
      expect(mixpanelServiceSpy).toHaveBeenCalledWith('');
    })
  })

  describe('window:keydown', () => {
    it('should handle the result and set variables correctly', () => {
      let submit = component.submitForm;
      component.onKeyPress(new KeyboardEvent('keyPress', { key: 'Enter' }));
      expect(component.submitForm).toBe(submit + 1);
    })
  })
});