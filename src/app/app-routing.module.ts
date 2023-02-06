import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from './_helper/auth.guard';

const routes: Routes = [
  { path: 'core', loadChildren: () => import('./core-module/core.module').then(m => m.CoreModule), canActivate: [AuthGuard] },
  { path: 'channels', loadChildren: () => import('./channels-module/channels.module').then(m => m.ChannelsModule), canActivate: [AuthGuard] },
  { path: 'dashboard/:id', loadChildren: () => import('./dashboard-module/dashboard.module').then(m => m.DashboardModule), canActivate: [AuthGuard] },
  { path: 'dashboardNew/:id', loadChildren: () => import('./dashboard-new-module/dashboard-new.module').then(m => m.DashboardNewModule), canActivate: [AuthGuard] },
  { path: 'dashboardNew', loadChildren: () => import('./dashboard-new-module/dashboard-new.module').then(m => m.DashboardNewModule), canActivate: [AuthGuard] },
  { path: 'settings', loadChildren: () => import('./settings-module/settings.module').then(m => m.SettingsModule), canActivate: [AuthGuard] },
  { path: 'revenueDrilldown', loadChildren: () => import('./revenue-drill-down/revenue-drill-down.module').then(m => m.RevenueDrillDownModule), canActivate: [AuthGuard] },
  { path: 'revenueRecon', loadChildren: () => import('./revenue-reconciliation/revenue-reconciliation.module').then(m => m.RevenueReconciliationModule), canActivate: [AuthGuard] },
  { path: 'tickets', loadChildren: () => import('./tickets-module/tickets.module').then(m => m.TicketsModule), canActivate: [AuthGuard] },
  { path: 'training', loadChildren: () => import('./training/training.module').then(m => m.TrainingModule), canActivate: [AuthGuard] },
  { path: 'simulation', loadChildren: () => import('./simulation-module/simulation.module').then(m => m.SimulationModule), canActivate: [AuthGuard] },
  { path: 'creatives', loadChildren: () => import('./creatives-repository-module/creatives-repository.module').then(m => m.CreativesRepositoryModule), canActivate: [AuthGuard] },
  { path: 'notification', loadChildren: () => import('./notification-module/notification.module').then(m => m.NotificationModule), canActivate: [AuthGuard] },
  { path: 'systems', loadChildren: () => import('./systems-module/systems.module').then(m => m.SystemsModule) },
  { path: 'sdms', loadChildren: () => import('./supply-demand-management/supply-demand-management.module'). then(m => m.SupplyDemandManagementModule)},
  { path: '**', redirectTo: 'systems/pageNotFound' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
