import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { RevenueReconWrapperComponent } from './revenue-recon-wrapper/revenue-recon-wrapper.component';


const routes: Routes = [
  {path: '', component: RevenueReconWrapperComponent},
  {path: '**', redirectTo: 'login'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RevenueReconciliationRoutingModule { }
