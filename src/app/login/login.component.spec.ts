/* Testing Modules */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';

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

describe('LoginComponent', () => {
  let component: LoginComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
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
        StartupService,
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
});