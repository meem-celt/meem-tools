import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { ReactiveFormsModule } from '@angular/forms';
import { AccordionModule } from 'ngx-bootstrap/accordion';

// module local components
import { SidePaneComponent } from './side-pane/side-pane.component';
import { ActionItemsComponent } from './action-items/action-items.component';


@NgModule({
  declarations: [SidePaneComponent, ActionItemsComponent],
  imports: [
    CommonModule,
    SharedModuleModule,
    ReactiveFormsModule,
    AccordionModule.forRoot(),
  ],
  exports: [
    SidePaneComponent
  ],
  providers: []
})
export class CommonPaneModule { }
