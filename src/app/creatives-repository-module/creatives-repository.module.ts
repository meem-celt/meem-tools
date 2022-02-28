import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { CreativesRepositoryComponent } from './creatives-repository/creatives-repository.component';
import { CreativesRepositoryRoutingModule } from './creatives-repository-routing.module';
import { CreativesRepositoryDetailComponent } from './creatives-repository-detail/creatives-repository-detail.component';
import { ChannelsModule } from '../channels-module/channels.module';
import { CreativesRepositoryModalComponent } from './creatives-repository-modal/creatives-repository-modal.component';
import { ReactiveFormsModule } from '@angular/forms';
import { CreativesRepositoryWizardTabComponent } from './creatives-repository-wizard-tab/creatives-repository-wizard-tab.component';
import { CreativesRepositoryPreviewComponent } from './creatives-repository-preview/creatives-repository-preview.component';
import { NgxFileDropModule } from 'ngx-file-drop';



@NgModule({
  declarations: [
    CreativesRepositoryComponent,
    CreativesRepositoryDetailComponent,
    CreativesRepositoryModalComponent,
    CreativesRepositoryWizardTabComponent,
    CreativesRepositoryPreviewComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    ChannelsModule,
    CreativesRepositoryRoutingModule,
    ReactiveFormsModule,
    NgxFileDropModule,
  ]
})
export class CreativesRepositoryModule { }
