import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LeadSummaryComponent } from './lead-summary/lead-summary.component';


const routes: Routes = [
  {path: 'leadSummary', component: LeadSummaryComponent },
  {path: '**', redirectTo: 'login'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CoreRoutingModule { }
