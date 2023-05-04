import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TicketsSummaryComponent } from './tickets-summary/tickets-summary.component';
import { TicketDetailComponent } from './ticket-detail/ticket-detail.component';
import { NotificationCenterComponent } from './notification-center/notification-center.component';
import { CreativesRepositoryComponent } from './creatives-repository/creatives-repository.component';
import { CreativeDetailComponent } from './creative-detail/creative-detail.component';
import { RevenueReconComponent } from './revenue-recon/revenue-recon.component';
import { RevenueDrillDownComponent } from './revenue-drill-down/revenue-drill-down.component';
import { CreateSimulationComponent } from './simulation/create-simulation/create-simulation.component';
import { SimulationDetailsComponent } from './simulation/simulation-details/simulation-details.component';
import { SimulationComponent } from './simulation/simulation.component';
import { SupplyCenterComponent } from './supply-center/supply-center.component';
import { SupplyDemandManagementComponent } from './supply-demand-management/supply-demand-management.component';
import { AuthGuard } from 'src/app/_helper/auth.guard';

const routes: Routes = [
  { path: 'ticketSummary', component: TicketsSummaryComponent, canActivate: [AuthGuard] },
  { path: 'ticketDetail/:id', component: TicketDetailComponent, canActivate: [AuthGuard] },
  { path: 'notifications', component: NotificationCenterComponent, canActivate: [AuthGuard] },
  { path: 'creativesRepository', component: CreativesRepositoryComponent, canActivate: [AuthGuard] },
  { path: 'creativeDetail/:id', component: CreativeDetailComponent, canActivate: [AuthGuard] },
  { path: 'revenueRecon', component: RevenueReconComponent, canActivate: [AuthGuard] },
  { path: 'revenueDrilldown', component: RevenueDrillDownComponent, canActivate: [AuthGuard] },
  { path: 'simulationSummary', component: SimulationComponent, canActivate: [AuthGuard] },
  { path: 'createSimulation', component: CreateSimulationComponent, canActivate: [AuthGuard] },
  { path: 'simulationDetail/:id', component: SimulationDetailsComponent, canActivate: [AuthGuard] },
  { path: 'supplyCenter', component: SupplyCenterComponent, canActivate: [AuthGuard] },
  { path: 'supplyDemandManagement', component: SupplyDemandManagementComponent, canActivate: [AuthGuard] }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ToolsRoutingModule { }
