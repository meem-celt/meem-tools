import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { CreativesRepositoryComponent } from './creatives-repository.component';
import { CreativesRepositoryRoutingModule } from './creatives-repository-routing.module';
import { CreativesRepositoryDetailComponent } from './creatives-repository-detail/creatives-repository-detail.component';

@NgModule({
  declarations: [
    CreativesRepositoryComponent,
    CreativesRepositoryDetailComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    CreativesRepositoryRoutingModule
  ]
})
export class CreativesRepositoryModule { }
