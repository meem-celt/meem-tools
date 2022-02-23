import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { RevenueReconciliationComponent } from './revenue-reconciliation/revenue-reconciliation.component';


const routes: Routes = [
  {path: '', component: RevenueReconciliationComponent},
  {path: '**', redirectTo: 'login'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RevenueReconciliationRoutingModule { }
