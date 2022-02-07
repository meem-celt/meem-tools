// Angular library import
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';

import { NgxFileDropModule } from 'ngx-file-drop';
import { ImageCropperModule } from 'ngx-image-cropper'

// Services and helper
import { ApiService } from './_services/api.service';
import { PrefrencesService } from './_services/preferences.service';
import { HttpClientService } from './_services/http-client.service';
import { CacheService } from './_services/cache.service';
import { DataShareService } from './_services/dataShare.service';
import { BreadcrumbService } from './_services/breadcrumb.service';
import { WizardService } from './shared-module/wizard/_service/wizard.service';
import { AppConfig } from './app.config';
import { JwtInterceptor } from './_helper/jwt.interceptor';
import { PageComponentActionsService } from './_services/pageConfig.service';
import { MixpanelService } from './_services/mixpanel.service';

// Component for root app
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HeaderComponent } from './header/header.component';
import { BreadcrumbComponent } from './breadcrumb/breadcrumb.component';
import { TopHeaderComponent } from './top-header/top-header.component';
import { NotchComponent } from './top-header/notch/notch.component';
import { LoginComponent } from './login/login.component';
import { AnalyticsComponent } from './analytics/analytics.component'

// chartist for angular
import { ChartistModule } from 'ng-chartist';

// Shared Modules link - (Datatable)
import { SharedModuleModule } from './shared-module/shared-module.module';
import { FormatDatePipe } from './_pipes/formatDate/format-date.pipe';
import { TruncatePipe } from './_pipes/truncate/truncate.pipe';
import { FieldControlService } from './shared-module/custom-forms/_service/field-control.service';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { TimepickerModule } from 'ngx-bootstrap/timepicker';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { SnackbarModule } from './snackbar/snackbar.module';
import { SearchModule } from './search-module/search-module.module';
import { ModalModule } from 'ngx-bootstrap/modal';
import { AngularFireMessagingModule } from '@angular/fire/messaging';
import { AngularFireModule } from '@angular/fire';
import { environment } from 'src/environments/environment';
import { MessagingService } from './_services/messaging.service';
import { NotificationShare } from './_services/notitificationShare.service';
import { ChangeProfileModalComponent } from './header/change-profile-modal/change-profile-modal.component';
import { DialogBoxModule } from './dialog-box/dialog-box.module';
import { SnackbarService } from '../app/snackbar/service/snackbar.service';
import { TexthighlightPipe } from './_pipes/highlight/texthighlight.pipe';
import { CreateButtonComponent } from './top-header/create-button/create-button.component';
import { TitleComponent } from './top-header/title/title.component';
import { GlobalFilterComponent } from './top-header/title/global-filter/global-filter.component';
import { ObjectStatusComponent } from './top-header/object-status/object-status.component';
import { DrilldownToggleComponent } from './top-header/drilldown-toggle/drilldown-toggle.component';
import { EditButtonComponent } from './top-header/edit-button/edit-button.component';
import { CommonPaneModule } from './common-pane/common-pane.module';
import { WizardModule } from './wizard-module/wizard-module.module';
import { BulkWizardModule } from './bulk-wizard-module/bulk-wizard-module.module';
import { ErrorsHandlerModule } from './errors-handler/errors-handler/errors-handler.module';
import { FooterComponent } from './footer/footer.component';
import { SidePaneCommonComponent } from './side-pane-common/side-pane-common/side-pane-common.component';
import { CoreModule } from './core-module/core.module';
import { WizardSingleEntityModule } from './wizard-single-entity/wizard-single-entity.module';
import { ParentComponent } from './parent/parent.component';
import { HistoryModule } from './history-module/history-module.module';
import { ChangeHistoryButtonComponent } from './top-header/change-history-button/change-history-button.component';
import { LoaderModule } from './loader/loader.module';
import { CommonSidePaneModule } from './common-side-pane/common-side-pane.module';


@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    TopHeaderComponent,
    NotchComponent,
    LoginComponent,
    FormatDatePipe,
    TruncatePipe,
    BreadcrumbComponent,
    ChangeProfileModalComponent,
    TexthighlightPipe,
    CreateButtonComponent,
    TitleComponent,
    GlobalFilterComponent,
    ObjectStatusComponent,
    DrilldownToggleComponent,
    EditButtonComponent,
    FooterComponent,
    SidePaneCommonComponent,
    AnalyticsComponent,
    ParentComponent,
    ChangeHistoryButtonComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    NgxFileDropModule,
    ImageCropperModule,
    ReactiveFormsModule,
    ChartistModule,
    SharedModuleModule,
    SearchModule,
    SnackbarModule,
    SearchModule,
    BsDatepickerModule.forRoot(),
    TimepickerModule.forRoot(),
    BrowserAnimationsModule,
    BsDropdownModule.forRoot(),
    TooltipModule.forRoot(),
    ModalModule.forRoot(),
    AngularFireMessagingModule,
    AngularFireModule.initializeApp(environment.firebase),
    DialogBoxModule,
    CommonPaneModule,
    WizardModule,
    BulkWizardModule,
    ErrorsHandlerModule,
    CoreModule,
    WizardSingleEntityModule,
    HistoryModule,
    LoaderModule,
    CommonSidePaneModule
  ],
  providers: [
    ApiService,
    PrefrencesService,
    HttpClientService,
    CacheService,
    DataShareService,
    BreadcrumbService,
    WizardService,
    AppConfig,
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true },
    FieldControlService,
    FormatDatePipe,
    TruncatePipe,
    MessagingService,
    NotificationShare,
    SnackbarService,
    PageComponentActionsService,
    MixpanelService
  ],
  bootstrap: [
    AppComponent
  ],
  exports: [
    SharedModuleModule,
    ReactiveFormsModule,
  ]
})
export class AppModule { }
