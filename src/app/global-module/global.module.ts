import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { SnackbarComponent } from './snackbar/snackbar.component';
import { AnalyticsComponent } from './analytics/analytics.component';
import { ErrorsComponent } from './error-handler/errors/errors.component';
import { ErrorHandlerComponent } from './error-handler/error-handler.component';
import { DialogComponent } from './dialog-box/dialog.component';
import { ChangeProfileModalComponent } from './header/change-profile-modal/change-profile-modal.component';
import { FooterComponent } from './footer/footer.component';
import { SearchComponent } from './search/search.component';
import { HeaderComponent } from './header/header.component';

// top header component
import { TopHeaderComponent } from './top-header/top-header.component';
import { BreadcrumbComponent } from './top-header/breadcrumb/breadcrumb.component';
import { TitleComponent } from './top-header/title/title.component';
import { GlobalFilterComponent } from './top-header/title/global-filter/global-filter.component';
import { ObjectStatusComponent } from './top-header/title/object-status/object-status.component';
import { CreateButtonComponent } from './top-header/create-button/create-button.component';
import { EditButtonComponent } from './top-header/edit-button/edit-button.component';
import { CommentButtonComponent } from './top-header/comment-button/comment-button.component';
import { ChangeHistoryButtonComponent } from './top-header/change-history-button/change-history-button.component';
import { NotchComponent } from './top-header/notch/notch.component';

import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';

import { TexthighlightPipe } from 'src/app/_pipes/highlight/texthighlight.pipe';

import { CommonSidePaneModule } from 'src/app/common-side-pane/common-side-pane.module';
import { SharedModuleModule } from 'src/app/shared-module/shared-module.module';
import { DashboardModule } from 'src/app/dashboard-module/dashboard.module';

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
    ChangeProfileModalComponent,
    HeaderComponent,
    TopHeaderComponent,
    FooterComponent,
    SearchComponent,
    TexthighlightPipe,
    BreadcrumbComponent,
    CreateButtonComponent,
    TitleComponent,
    GlobalFilterComponent,
    ObjectStatusComponent,
    EditButtonComponent,
    ChangeHistoryButtonComponent,
    CommentButtonComponent,
    NotchComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    BrowserAnimationsModule,
    CommonSidePaneModule,
    SharedModuleModule,
    AccordionModule.forRoot(),
    ModalModule.forRoot(),
    TooltipModule.forRoot(),
    BsDropdownModule.forRoot(),
    NgxFileDropModule,
    ImageCropperModule,
    DashboardModule,
    NgxHotjarModule
  ],
  exports: [
    AnalyticsComponent,
    HeaderComponent,
    FooterComponent,
    SnackbarComponent,
    ErrorHandlerComponent,
    DialogComponent,
    BreadcrumbComponent,
    TopHeaderComponent
  ],
  providers: [
    MixpanelService,
    ErrorHandlingService,
    TexthighlightPipe,
    BreadcrumbService
  ]
})
export class GlobalModule { }
