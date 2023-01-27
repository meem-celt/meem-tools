import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from '../_helper/auth.guard';
import { SdmComponent } from './sdm/sdm.component';
import { SuperWidgetComponent } from './super-widget/super-widget.component';

const routes: Routes = [
  {path: '', component: SdmComponent, canActivate: [AuthGuard] },
  {path: 'super', component: SuperWidgetComponent, canActivate: [AuthGuard] },
  {path: '**', redirectTo: 'login'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SupplyDemandManagementRoutingModule { }