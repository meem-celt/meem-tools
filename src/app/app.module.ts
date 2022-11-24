// Angular library import
import { APP_INITIALIZER, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';

// Services and helper
import { AppConfig } from './app.config';
import { JwtInterceptor } from './_helper/jwt.interceptor';
import { ApiService } from './_services/api.service';
import { PrefrencesService } from './_services/preferences.service';
import { HttpClientService } from './_services/http-client.service';
import { CacheService } from './_services/cache.service';
import { DataShareService } from './_services/dataShare.service';

import { WizardService } from './wizard-module/_service/wizard.service';
import { PageComponentActionsService } from './_services/pageConfig.service';
import { MessagingService } from './_services/messaging.service';
import { NotificationShare } from './_services/notitificationShare.service';
import { FieldControlService } from './shared-module/custom-forms/_service/field-control.service';
import { NgxOtpInputService } from './shared-module/custom-forms/ngx-otp-input/ngx-otp-input.service';
import { StartupService } from './_services/startUp.service';
import { InitialAPIService } from './_services/initialAPI.service';

// Component for root app
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { LoginComponent } from './login/login.component';
import { GlobalModule } from './global-module/global.module';
import { WizardModule } from './wizard-module/wizard-module.module';

// Shared Modules link - (Datatable)
import { SharedModuleModule } from './shared-module/shared-module.module';
import { TruncatePipe } from './_pipes/truncate/truncate.pipe';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { SearchModule } from './search-module/search-module.module';
import { ModalModule } from 'ngx-bootstrap/modal';
import { AngularFireModule } from '@angular/fire/compat';
import { AngularFireMessagingModule } from '@angular/fire/compat/messaging';
import { TexthighlightPipe } from './_pipes/highlight/texthighlight.pipe';
import { LoaderModule } from './loader/loader.module';
import { CommonSidePaneModule } from './common-side-pane/common-side-pane.module';
import { environment } from 'src/environments/environment';
import { NotificationService } from './_services/notification.service';

export function startupServiceFactory(startupService: StartupService): Function {
  return () => startupService.load();
}
declare var firebaseConfig:any;

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    TruncatePipe,
    TexthighlightPipe
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    SharedModuleModule,
    WizardModule,
    SearchModule,
    BrowserAnimationsModule,
    BsDropdownModule.forRoot(),
    TooltipModule.forRoot(),
    ModalModule.forRoot(),
    AngularFireMessagingModule,
    AngularFireModule.initializeApp(environment.production ? firebaseConfig : environment.firebase),
    LoaderModule,
    CommonSidePaneModule,
    GlobalModule
  ],
  providers: [
    ApiService,
    PrefrencesService,
    HttpClientService,
    CacheService,
    DataShareService,
    WizardService,
    AppConfig,
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
    FieldControlService,
    TruncatePipe,
    MessagingService,
    InitialAPIService,
    NotificationShare,
    PageComponentActionsService,
    NgxOtpInputService,
    StartupService,
    NotificationService,
    {
        // Provider for APP_INITIALIZER
        provide: APP_INITIALIZER,
        useFactory: startupServiceFactory,
        deps: [StartupService],
        multi: true
    }
  ],
  bootstrap: [
    AppComponent
  ]
})
export class AppModule { }
