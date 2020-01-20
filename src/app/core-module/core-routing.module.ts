import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LeadSummaryComponent } from './lead-summary/lead-summary.component';
import { LeadDetailComponent } from './lead-detail/lead-detail.component';


const routes: Routes = [
  {path: 'leadSummary', component: LeadSummaryComponent },
  {path: 'leadDetail/:id', component: LeadDetailComponent },
  {path: '**', redirectTo: 'login'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CoreRoutingModule { }
