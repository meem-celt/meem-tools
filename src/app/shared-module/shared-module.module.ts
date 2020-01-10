import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { CommonDatatableComponent } from './datatable/datatable.component';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { CellComponent } from './datatable/cell/cell.component';
import { PagerComponent } from './datatable/pager/pager.component';
import { HeaderCellComponent } from './datatable/header-cell/header-cell.component';
import { TypeIconPipe } from './_pipes/type-icon/type-icon.pipe';
import { StatusHTMLPipe } from './_pipes/status-html/status-html.pipe';

import { InputFieldsComponent } from './custom-forms/input-fields.component';


@NgModule({
  declarations: [
    CommonDatatableComponent,
    CellComponent,
    PagerComponent,
    HeaderCellComponent,
    TypeIconPipe,
    StatusHTMLPipe,
    InputFieldsComponent
  ],
  imports: [
    CommonModule,
    NgxDatatableModule,
    ReactiveFormsModule
  ],
  exports: [
    CommonDatatableComponent,
    InputFieldsComponent
  ]
})
export class SharedModuleModule { }
