import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ChannelsComponent } from './channels/channels.component';
import { AdvertiserDetailComponent } from './channels/advertiser-detail/advertiser-detail.component';


const routes: Routes = [
  {path: '', component: ChannelsComponent },
  {path: 'advertiser/:id',component: AdvertiserDetailComponent},
  {path: '**', redirectTo: 'login'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ChannelsRouting { }
