import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationRoutingModule } from './notification-routing.module';
import { NotificationCenterComponent } from './notification-center/notification-center.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { NotificationDetailsComponent } from './notification-details/notification-details.component';
import { TooltipModule } from 'ngx-bootstrap/tooltip';



@NgModule({
  declarations: [NotificationCenterComponent, NotificationDetailsComponent],
  imports: [
    CommonModule,
    NotificationRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModuleModule,
    TooltipModule.forRoot(),
  ],
  exports: [
    NotificationDetailsComponent
  ]
})
export class NotificationModule { }
