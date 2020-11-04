import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
// module local components
import { SidePaneComponent } from './side-pane/side-pane.component';


@NgModule({
  declarations: [SidePaneComponent],
  imports: [
    CommonModule,
    SharedModuleModule
  ],
  exports: [
    SidePaneComponent
  ]
})
export class CommonPaneModule { }
