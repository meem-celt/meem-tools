import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from 'src/app/shared-module/shared-module.module';

import { SnackbarComponent } from './snackbar/snackbar.component';
import { AnalyticsComponent } from './analytics/analytics.component';
import { ErrorsComponent } from './error-handler/errors/errors.component';
import { ErrorHandlerComponent } from './error-handler/error-handler.component';
import { DialogComponent } from './dialog-box/dialog.component';
import { HeaderComponent } from './header/header.component';
import { ChangeProfileModalComponent } from './header/change-profile-modal/change-profile-modal.component';

import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';

import { AccordionModule } from 'ngx-bootstrap/accordion';
import { ModalModule } from 'ngx-bootstrap/modal';
import { NgxFileDropModule } from 'ngx-file-drop';
import { ImageCropperModule } from 'ngx-image-cropper';

@NgModule({
  declarations: [
    AnalyticsComponent,
    SnackbarComponent,
    ErrorsComponent,
    ErrorHandlerComponent,
    DialogComponent,
    HeaderComponent,
    ChangeProfileModalComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    AccordionModule.forRoot(),
    ModalModule.forRoot(),
    NgxFileDropModule,
    ImageCropperModule
  ],
  exports: [
    AnalyticsComponent,
    SnackbarComponent,
    ErrorHandlerComponent,
    DialogComponent
  ],
  providers: [
    MixpanelService,
    ErrorHandlingService
  ]
})
export class GlobalModule { }
