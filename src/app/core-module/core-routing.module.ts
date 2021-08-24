import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LeadSummaryComponent } from './lead-summary/lead-summary.component';
import { LeadDetailComponent } from './lead-detail/lead-detail.component';
import { LineItemDetailComponent } from './line-item-detail/line-item-detail.component';
import { GoalDetailComponent } from './goal-detail/goal-detail.component';
import { CampaignDetailComponent } from './campaign-detail/campaign-detail.component';
import { AdDetailComponent } from './ad-detail/ad-detail.component';
import { AuthGuard } from '../_helper/auth.guard';
import { ProposalDetailComponent } from './proposal-detail/proposal-detail.component';
import { ProposalLineItemDetailComponent } from './proposal-line-item-detail/proposal-line-item-detail.component';


const routes: Routes = [
  {path: '', component: LeadSummaryComponent, canActivate: [AuthGuard] },
  {path: 'leadDetail/:id', component: LeadDetailComponent, canActivate: [AuthGuard] },
  {path: 'lineItemDetail/:id', component: LineItemDetailComponent, canActivate: [AuthGuard] },
  {path: 'proposalLineItemDetail/:id', component: ProposalLineItemDetailComponent, canActivate: [AuthGuard] },
  {path: 'goalDetail/:id', component: GoalDetailComponent, canActivate: [AuthGuard] },
  {path: 'campaignDetail/:id', component: CampaignDetailComponent, canActivate: [AuthGuard] },
  {path: 'adDetail/:id', component: AdDetailComponent, canActivate: [AuthGuard] },
  {path: 'proposalDetail/:id', component: ProposalDetailComponent, canActivate: [AuthGuard] },
  {path: '**', redirectTo: 'login'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CoreRoutingModule { }
