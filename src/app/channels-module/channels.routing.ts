 
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ChannelsComponent } from './channels/channels.component';
import { AdvertiserDetailComponent } from './channels/advertiser-detail/advertiser-detail.component';
import { BrandDetailComponent } from './channels/brand-detail/brand-detail.component';
import { AgencyDetailComponent } from './channels/agency-detail/agency-detail.component';
import { AuthGuard } from '../_helper/auth.guard';


const routes: Routes = [
  { path: '', component: ChannelsComponent, canActivate: [AuthGuard] },
  { path: 'advertiser/:id', component: AdvertiserDetailComponent, canActivate: [AuthGuard] },
  { path: 'brand/:id', component: BrandDetailComponent, canActivate: [AuthGuard] },
  { path: 'agency/:id', component: AgencyDetailComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: 'login' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ChannelsRouting { }