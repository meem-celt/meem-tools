import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxFileDropModule } from 'ngx-file-drop';
import { ImageCropperModule } from 'ngx-image-cropper';
import { SettingsRoutingModule } from './settings-routing.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';

/* Components */
import { SettingsComponent } from './settings/settings.component';
import { ChangeImageModalComponent } from './change-image-modal/change-image-modal.component';

@NgModule({
  declarations: [
    SettingsComponent,
    ChangeImageModalComponent
  ],
  imports: [
    CommonModule,
    SharedModuleModule,
    SettingsRoutingModule,
    NgxFileDropModule,
    ImageCropperModule
  ]
})
export class SettingsModule { }
