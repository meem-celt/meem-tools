import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from 'src/app/shared-module/shared-module.module';

import { SnackbarComponent } from './snackbar/snackbar.component';
import { AnalyticsComponent } from './analytics/analytics.component';

import { MixpanelService } from 'src/app/_services/mixpanel.service';

@NgModule({
  declarations: [
    AnalyticsComponent,
    SnackbarComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule
  ],
  exports: [
    AnalyticsComponent,
    SnackbarComponent
  ],
  providers: [
    MixpanelService
  ]
})
export class GlobalModule { }
