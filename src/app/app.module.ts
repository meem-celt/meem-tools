// Angular library import
import { APP_INITIALIZER, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ServiceWorkerModule } from '@angular/service-worker';
import { AngularFireModule } from '@angular/fire/compat';
import { AngularFireMessagingModule } from '@angular/fire/compat/messaging';

// Services and helper
import { AppConfig } from './app.config';
import { JwtInterceptor } from './_helper/jwt.interceptor';
import { PrefrencesService } from './_services/preferences.service';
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
import { environment } from 'src/environments/environment';
import { BackGroundService } from './_services/background.service';

export function startupServiceFactory(startupService: StartupService): Function {
  return () => startupService.load();
}
declare var firebaseConfig:any;

@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    WizardModule,
    AngularFireMessagingModule,
    AngularFireModule.initializeApp(environment.production ? firebaseConfig : environment.firebase),
    GlobalModule,
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: environment.production,
      // Register the ServiceWorker as soon as the application is stable
      // or after 30 seconds (whichever comes first).
      registrationStrategy: 'registerWhenStable:30000'
    })
  ],
  providers: [
    AppConfig,
    HttpClientService,
    CacheService,
    PageComponentActionsService,
    PrefrencesService,
    InitialAPIService,
    StartupService,
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
    { provide: APP_INITIALIZER, useFactory: startupServiceFactory, deps: [StartupService], multi: true },
    BackGroundService
  ],
  bootstrap: [
    AppComponent
  ]
})
export class AppModule { }
