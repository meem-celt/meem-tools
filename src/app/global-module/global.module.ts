import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { SnackbarComponent } from './snackbar/snackbar.component';
import { AnalyticsComponent } from './analytics/analytics.component';
import { ErrorsComponent } from './error-handler/errors/errors.component';
import { ErrorHandlerComponent } from './error-handler/error-handler.component';
import { DialogComponent } from './dialog-box/dialog.component';
import { DownloadJSONComponent } from './download-json/download-json.component';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { SearchComponent } from './search/search.component';
import { TopHeaderComponent } from './top-header/top-header.component';

import { ToolsComponent } from './header/tools/tools.component';
import { ChangeProfileModalComponent } from './header/change-profile-modal/change-profile-modal.component';
import { CreateButtonComponent } from './top-header/create-button/create-button.component';
import { EditButtonComponent } from './top-header/edit-button/edit-button.component';
import { ChangeHistoryButtonComponent } from './top-header/change-history-button/change-history-button.component';
import { CommentButtonComponent } from './top-header/comment-button/comment-button.component';
import { BreadcrumbComponent } from './top-header/breadcrumb/breadcrumb.component';
import { NotchComponent } from './top-header/notch/notch.component';
import { TitleComponent } from './top-header/title/title.component';
import { ObjectStatusComponent } from './top-header/title/object-status/object-status.component';
import { GlobalFilterComponent } from './top-header/title/global-filter/global-filter.component';

import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { MessagingService } from 'src/app/_services/messaging.service';
import { NotificationShare } from 'src/app/_services/notitificationShare.service';
import { FieldControlService } from '../shared-module/custom-forms/_service/field-control.service';
import { DataShareService } from '../_services/dataShare.service';
import { UserService } from '../_services/user.service';
import { TexthighlightPipe } from 'src/app/_pipes/highlight/texthighlight.pipe';

import { DashboardModule } from '../dashboard-module/dashboard.module';
import { CommonSidePaneModule } from 'src/app/common-side-pane/common-side-pane.module';
import { SharedModuleModule } from 'src/app/shared-module/shared-module.module';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { ModalModule } from 'ngx-bootstrap/modal';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { NgxFileDropModule } from 'ngx-file-drop';
import { ImageCropperModule } from 'ngx-image-cropper';
import { NgxHotjarModule } from 'ngx-hotjar';

@NgModule({
  declarations: [
    AnalyticsComponent,
    SnackbarComponent,
    ErrorsComponent,
    ErrorHandlerComponent,
    DialogComponent,
    DownloadJSONComponent,
    ChangeProfileModalComponent,
    HeaderComponent,
    FooterComponent,
    SearchComponent,
    TopHeaderComponent,
    BreadcrumbComponent,
    NotchComponent,
    CreateButtonComponent,
    TitleComponent,
    GlobalFilterComponent,
    ObjectStatusComponent,
    EditButtonComponent,
    ChangeHistoryButtonComponent,
    CommentButtonComponent,
    ToolsComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    BrowserAnimationsModule,
    CommonSidePaneModule,
    SharedModuleModule,
    AccordionModule.forRoot(),
    ModalModule.forRoot(),
    TooltipModule.forRoot(),
    BsDropdownModule.forRoot(),
    NgxFileDropModule,
    ImageCropperModule,
    NgxHotjarModule,
    DashboardModule
  ],
  exports: [
    AnalyticsComponent,
    HeaderComponent,
    FooterComponent,
    TopHeaderComponent
  ],
  providers: [
    MixpanelService,
    ErrorHandlingService,
    BreadcrumbService,
    MessagingService,
    NotificationShare,
    FieldControlService,
    DataShareService,
    UserService,
    TexthighlightPipe
  ]
})
export class GlobalModule { }
