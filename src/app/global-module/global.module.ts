import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from 'src/app/shared-module/shared-module.module';

import { SnackbarComponent } from './snackbar/snackbar.component';
import { AnalyticsComponent } from './analytics/analytics.component';
import { ErrorsComponent } from './error-handler/errors/errors.component';
import { ErrorHandlerComponent } from './error-handler/error-handler.component';
import { DialogComponent } from './dialog-box/dialog.component';
import { BreadcrumbComponent } from './breadcrumb/breadcrumb.component';

import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';

import { AccordionModule } from 'ngx-bootstrap/accordion';
import { ModalModule } from 'ngx-bootstrap/modal';

@NgModule({
  declarations: [
    AnalyticsComponent,
    SnackbarComponent,
    ErrorsComponent,
    ErrorHandlerComponent,
    DialogComponent,
    BreadcrumbComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    AccordionModule.forRoot(),
    ModalModule.forRoot()
  ],
  exports: [
    AnalyticsComponent,
    SnackbarComponent,
    ErrorHandlerComponent,
    DialogComponent,
    BreadcrumbComponent
  ],
  providers: [
    MixpanelService,
    ErrorHandlingService,
    BreadcrumbService
  ]
})
export class GlobalModule { }
