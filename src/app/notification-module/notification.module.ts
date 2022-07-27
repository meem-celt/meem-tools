import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationRoutingModule } from './notification-routing.module';
import { NotificationCenterComponent } from './notification-center/notification-center.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { CommonSidePaneModule } from '../common-side-pane/common-side-pane.module';
import { NotificationDetailsComponent } from './notification-details/notification-details.component';



@NgModule({
  declarations: [NotificationCenterComponent, NotificationDetailsComponent],
  imports: [
    CommonModule,
    NotificationRoutingModule,
    SharedModuleModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModuleModule
  ],
  exports: [
    NotificationDetailsComponent
  ]
})
export class NotificationModule { }
