import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { ReactiveFormsModule } from '@angular/forms';

// module local components
import { SidePaneComponent } from './side-pane/side-pane.component';


@NgModule({
  declarations: [SidePaneComponent],
  imports: [
    CommonModule,
    SharedModuleModule,
    ReactiveFormsModule
  ],
  exports: [
    SidePaneComponent
  ]
})
export class CommonPaneModule { }
