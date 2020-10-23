import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { RevenueDrillDownComponent } from './revenue-drill-down/revenue-drill-down.component';

const routes: Routes = [
  {path: '', component: RevenueDrillDownComponent },
  {path: '**', redirectTo: 'login'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RevenueDrillDownRoutingModule { }