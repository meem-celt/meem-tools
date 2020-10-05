import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BasicComponent } from './basic/basic.component';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import { SharedModuleModule } from '../shared-module/shared-module.module';



@NgModule({
  declarations: [BasicComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModuleModule
  ],
  exports: [
    BasicComponent
  ],
  entryComponents: [
    BasicComponent
  ]
})
export class SearchModule { }
