 
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ChannelsComponent } from './channels/channels.component';
import { AdvertiserDetailComponent } from './channels/advertiser-detail/advertiser-detail.component';
import { BrandDetailComponent } from './channels/brand-detail/brand-detail.component';
import { AgencyDetailComponent } from './channels/agency-detail/agency-detail.component';


const routes: Routes = [
  { path: '', component: ChannelsComponent },
  { path: 'advertiser/:id', component: AdvertiserDetailComponent },
  { path: 'brand/:id', component: BrandDetailComponent },
  { path: 'agency/:id', component: AgencyDetailComponent },
  { path: '**', redirectTo: 'login' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ChannelsRouting { }