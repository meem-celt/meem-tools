import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { NotificationCenterComponent } from './notification-center/notification-center.component';

const routes: Routes = [
  {path: '', component: NotificationCenterComponent },
  {path: '**', redirectTo: 'login'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class NotificationRoutingModule { }