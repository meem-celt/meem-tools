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
import { BreadcrumbComponent } from './breadcrumb/breadcrumb.component';
import { ChangeProfileModalComponent } from './header/change-profile-modal/change-profile-modal.component';
import { FooterComponent } from './footer/footer.component';
import { SearchComponent } from './search/search.component';
import { HeaderComponent } from './header/header.component';

import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';

import { TexthighlightPipe } from 'src/app/_pipes/highlight/texthighlight.pipe';

import { CommonSidePaneModule } from 'src/app/common-side-pane/common-side-pane.module';
import { SharedModuleModule } from 'src/app/shared-module/shared-module.module';

import { AccordionModule } from 'ngx-bootstrap/accordion';
import { ModalModule } from 'ngx-bootstrap/modal';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { NgxFileDropModule } from 'ngx-file-drop';
import { ImageCropperModule } from 'ngx-image-cropper';

@NgModule({
  declarations: [
    AnalyticsComponent,
    SnackbarComponent,
    ErrorsComponent,
    ErrorHandlerComponent,
    DialogComponent,
    ChangeProfileModalComponent,
    HeaderComponent,
    FooterComponent,
    SearchComponent,
    TexthighlightPipe,
    BreadcrumbComponent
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
    ImageCropperModule
  ],
  exports: [
    AnalyticsComponent,
    HeaderComponent,
    FooterComponent,
    SnackbarComponent,
    ErrorHandlerComponent,
    DialogComponent,
    BreadcrumbComponent,
  ],
  providers: [
    MixpanelService,
    ErrorHandlingService,
    TexthighlightPipe,
    BreadcrumbService
  ]
})
export class GlobalModule { }
