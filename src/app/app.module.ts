// Angular library import
import { APP_INITIALIZER, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AngularFireModule } from '@angular/fire/compat';
import { AngularFireMessagingModule } from '@angular/fire/compat/messaging';
import { ModalModule } from 'ngx-bootstrap/modal';

// Services and helper
import { AppConfig } from './app.config';
import { JwtInterceptor } from './_helper/jwt.interceptor';
import { DataShareService } from './_services/dataShare.service';
import { PageComponentActionsService } from './_services/pageConfig.service';
import { HttpClientService } from './_services/http-client.service';
import { CacheService } from './_services/cache.service';
import { StartupService } from './_services/startUp.service';
import { InitialAPIService } from './_services/initialAPI.service';

// Component for root app
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { GlobalModule } from './global-module/global.module';
import { WizardModule } from './wizard-module/wizard-module.module';
import { LoaderModule } from './loader/loader.module';
import { environment } from 'src/environments/environment';

// Shared Modules link - (Datatable)
import { SearchModule } from './search-module/search-module.module';
import { TexthighlightPipe } from './_pipes/highlight/texthighlight.pipe';
import { CommonSidePaneModule } from './common-side-pane/common-side-pane.module';
import { PrefrencesService } from './_services/preferences.service';

export function startupServiceFactory(startupService: StartupService): Function {
  return () => startupService.load();
}
declare var firebaseConfig:any;

@NgModule({
  declarations: [
    AppComponent,
    TexthighlightPipe
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    WizardModule,
    SearchModule,
    BrowserAnimationsModule,
    ModalModule.forRoot(),
    AngularFireMessagingModule,
    AngularFireModule.initializeApp(environment.production ? firebaseConfig : environment.firebase),
    LoaderModule,
    CommonSidePaneModule,
    GlobalModule
  ],
  providers: [
    AppConfig,
    HttpClientService,
    CacheService,
    PageComponentActionsService,
    PrefrencesService,
    DataShareService,
    InitialAPIService,
    StartupService,
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
    { provide: APP_INITIALIZER, useFactory: startupServiceFactory, deps: [StartupService], multi: true }
  ],
  bootstrap: [
    AppComponent
  ]
})
export class AppModule { }
