import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsComponent } from './analytics/analytics.component';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@NgModule({
  declarations: [AnalyticsComponent],
  imports: [
    CommonModule
  ],
  exports: [
    AnalyticsComponent
  ],
  providers: [
    MixpanelService
  ]
})
export class GlobalModule { }
