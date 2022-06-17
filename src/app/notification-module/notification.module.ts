import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationRoutingModule } from './notification-routing.module';
import { NotificationCenterComponent } from './notification-center/notification-center.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CoreModule } from '../core-module/core.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { CommonSidePaneModule } from '../common-side-pane/common-side-pane.module';



@NgModule({
  declarations: [NotificationCenterComponent],
  imports: [
    CommonModule,
    NotificationRoutingModule,
    SharedModuleModule,
    FormsModule,
    ReactiveFormsModule,
    CoreModule,
    SharedModuleModule,
    CommonSidePaneModule
  ]
})
export class NotificationModule { }
