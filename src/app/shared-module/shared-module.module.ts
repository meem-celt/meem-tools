import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CommonDatatableComponent } from './datatable/datatable.component';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { CellComponent } from './datatable/cell/cell.component';
import { PagerComponent } from './datatable/pager/pager.component';
import { HeaderCellComponent } from './datatable/header-cell/header-cell.component';



@NgModule({
  declarations: [CommonDatatableComponent, CellComponent, PagerComponent, HeaderCellComponent],
  imports: [
    CommonModule,
    NgxDatatableModule
  ],
  exports: [CommonDatatableComponent]
})
export class SharedModuleModule { }
