import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BasicComponent } from './basic/basic.component';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { TexthighlightPipe } from '../_pipes/highlight/texthighlight.pipe';
import { ResultObjectComponent } from './result-object/result-object.component';



@NgModule({
  declarations: [BasicComponent, ResultObjectComponent],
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
  ],
  providers:[
    TexthighlightPipe,
  ]
})
export class SearchModule { }
