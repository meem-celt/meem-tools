import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { CreativesRepositoryComponent } from './creatives-repository.component';
import { CreativesRepositoryRoutingModule } from './creatives-repository-routing.module';
import { CreativeDetailComponent } from './creative-detail/creative-detail.component';

@NgModule({
  declarations: [
    CreativesRepositoryComponent,
    CreativeDetailComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    CreativesRepositoryRoutingModule
  ]
})
export class CreativesRepositoryModule { }
