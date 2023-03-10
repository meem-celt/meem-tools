import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from '../_helper/auth.guard';
import { SdmComponent } from './sdm/sdm.component';
import { SupplyCenterComponent } from './supply-center/supply-center.component';

const routes: Routes = [
  {path: 'calendar', component: SdmComponent },
  {path: 'supplyCenter', component: SupplyCenterComponent },
  {path: '**', redirectTo: 'login'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SupplyDemandManagementRoutingModule { }