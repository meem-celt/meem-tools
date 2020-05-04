import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChannelsComponent } from './channels/channels.component';
import { ChannelsRouting } from './channels.routing';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { ChannelsCardComponent } from './channels/channels-card/channels-card.component';



@NgModule({
  declarations: [ChannelsComponent, ChannelsCardComponent],
  imports: [
    CommonModule,
    ChannelsRouting,
    SharedModuleModule,
  ]
})
export class ChannelsModule { }
