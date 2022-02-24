import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { CreativesRepositoryComponent } from './creatives-repository/creatives-repository.component';
import { CreativesRepositoryRoutingModule } from './creatives-repository-routing.module';
import { CreativesRepositoryDetailComponent } from './creatives-repository-detail/creatives-repository-detail.component';
import { CommonPaneModule } from '../common-pane/common-pane.module';
import { ChannelsModule } from '../channels-module/channels.module';
import { CreativesRepositoryModalComponent } from './creatives-repository-modal/creatives-repository-modal.component';



@NgModule({
  declarations: [
    CreativesRepositoryComponent,
    CreativesRepositoryDetailComponent,
    CreativesRepositoryModalComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    CommonPaneModule,
    ChannelsModule,
    CreativesRepositoryRoutingModule
  ]
})
export class CreativesRepositoryModule { }
