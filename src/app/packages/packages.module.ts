import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { PackagesRoutingModule } from './packages-routing.module';
import { PackagesComponent } from './packages/packages.component';

@NgModule({
  declarations: [PackagesComponent],
  imports: [
    CommonModule,
    PackagesRoutingModule,
    SharedModuleModule,
    CommonModule,
    SharedModuleModule
  ],
  providers: [ ]
})
export class PackagesModule { }