import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LeadSummaryComponent } from './lead-summary/lead-summary.component';
import { LeadDetailComponent } from './lead-detail/lead-detail.component';
import { LineItemDetailComponent } from './line-item-detail/line-item-detail.component';
import { GoalDetailComponent } from './goal-detail/goal-detail.component';
import { CampaignDetailComponent } from './campaign-detail/campaign-detail.component';



const routes: Routes = [
  {path: 'leadSummary', component: LeadSummaryComponent },
  {path: 'leadDetail/:id', component: LeadDetailComponent },
  {path: 'lineItemDetail/:id', component: LineItemDetailComponent },
  {path: 'goalDetail/:id', component: GoalDetailComponent },
  {path: 'campaignDetail/:id', component: CampaignDetailComponent },
  {path: '**', redirectTo: 'login'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CoreRoutingModule { }
