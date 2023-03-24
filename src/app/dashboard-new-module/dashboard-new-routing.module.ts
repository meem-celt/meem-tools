import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from '../_helper/_utility/auth.guard';
import { DashboardNewComponent } from './dashboard-new.component';

const routes: Routes = [
  { path: '', component: DashboardNewComponent, canActivate: [AuthGuard] }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DashboardNewRoutingModule { }
