import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from '../_helper/auth.guard';
import { HomeComponent } from './home/home.component';
import { TrainingNavComponent } from './training-nav/training-nav.component'
// import { StickyHeaderComponent } from './sticky-header/sticky-header.component';
// import { ChannelsComponent } from './channels/channels.component';
// import { DashboardComponent } from './dashboard/dashboard.component';
// import { ErrorAndWarningsComponent } from './error-and-warnings/error-and-warnings.component';
// import { RevenueDrillDownComponent } from './revenue-drill-down/revenue-drill-down.component';
// import { CampaignsComponent } from './campaigns/campaigns.component';
// import { GoalsComponent } from './goals/goals.component';
// import { LineItemsComponent } from './line-items/line-items.component';
// import { LeadsComponent } from './leads/leads.component';
// import { ProposalsComponent } from './proposals/proposals.component';
// import { TicketsComponent } from './tickets/tickets.component';
// import { AdvertiserDetailComponent } from './advertiser-detail/advertiser-detail.component';
// import { BrandDetailComponent } from './brand-detail/brand-detail.component';
// import { AgencyDetailComponent } from './agency-detail/agency-detail.component';
// import { ContactsComponent } from './contacts/contacts.component';
// import { MeetingsComponent } from './meetings/meetings.component';
// import { ReportsComponent } from './reports/reports.component';
// import { RevenueReconciliationComponent } from './revenue-reconciliation/revenue-reconciliation.component';

const routes: Routes = [
   {path: '', component: HomeComponent, canActivate: [AuthGuard] },
   {path: '', component: TrainingNavComponent, canActivate: [AuthGuard] },
  // {path: 'stickyHeader', component: StickyHeaderComponent, canActivate: [AuthGuard] },
  // {path: 'channels', component: ChannelsComponent, canActivate: [AuthGuard] },
  // {path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  // {path: 'errorAndWarnings', component: ErrorAndWarningsComponent, canActivate: [AuthGuard] },
  // {path: 'revenueDrillDown', component: RevenueDrillDownComponent, canActivate: [AuthGuard] },
  // {path: 'campaigns', component: CampaignsComponent, canActivate: [AuthGuard] },
  // {path: 'goals', component: GoalsComponent, canActivate: [AuthGuard] },
  // {path: 'lineItems', component: LineItemsComponent, canActivate: [AuthGuard] },
  // {path: 'leads', component: LeadsComponent, canActivate: [AuthGuard] },
  // {path: 'proposals', component: ProposalsComponent, canActivate: [AuthGuard] },
  // {path: 'tickets', component: TicketsComponent, canActivate: [AuthGuard] },
  // {path: 'advertiserDetail', component: AdvertiserDetailComponent, canActivate: [AuthGuard] },
  // {path: 'brandDetail', component: BrandDetailComponent, canActivate: [AuthGuard] },
  // {path: 'agencyDetail', component: AgencyDetailComponent, canActivate: [AuthGuard] },
  // {path: 'contacts', component: ContactsComponent, canActivate: [AuthGuard] },
  // {path: 'meetings', component: MeetingsComponent, canActivate: [AuthGuard] },
  // {path: 'reports', component: ReportsComponent, canActivate: [AuthGuard] },
  // {path: 'revenueReconciliation', component: RevenueReconciliationComponent, canActivate: [AuthGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TrainingRoutingModule { }
