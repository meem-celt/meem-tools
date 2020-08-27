import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsRoutingModule } from './settings-routing.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';

/* Components */
import { SettingsComponent } from './settings/settings.component';

@NgModule({
  declarations: [
    SettingsComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    SettingsRoutingModule
  ]
})
export class SettingsModule { }
