import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';


import { CommonDatatableComponent } from './datatable/datatable.component';
import { CellComponent } from './datatable/cell/cell.component';
import { PagerComponent } from './datatable/pager/pager.component';
import { HeaderCellComponent } from './datatable/header-cell/header-cell.component';
import { InputFieldsComponent } from './custom-forms/input-fields.component';

import { TypeIconPipe } from './_pipes/type-icon/type-icon.pipe';
import { StatusHTMLPipe } from './_pipes/status-html/status-html.pipe';
import { DateRangePickerComponent } from './custom-forms/date-range-picker/date-range-picker.component';
import { TypeheadDropdownComponent } from './custom-forms/typehead-dropdown/typehead-dropdown.component';
import { TextBoxComponent } from './custom-forms/text-box/text-box.component';
import { ProgressChipsComponent } from './custom-forms/progress-chips/progress-chips.component';
import { TagsComponent } from './custom-forms/tags/tags.component';
import { FormatNumberPipe } from 'src/app/_pipes/formatNumber/format-number.pipe';
import { FilterComponent } from './datatable/filter/filter.component';
import { MultiSelectCheckboxDropdownComponent } from './custom-forms/multi-select-checkbox-dropdown/multi-select-checkbox-dropdown.component';
import { SingleDatePickerComponent } from './custom-forms/single-date-picker/single-date-picker.component';
import { FormArrayComponent } from './custom-forms/form-array/form-array.component';
import { MultiSelectTypeheadDropDownComponent } from './custom-forms/multi-select-typehead-drop-down/multi-select-typehead-drop-down.component';

@NgModule({
  declarations: [
    CommonDatatableComponent,
    CellComponent,
    PagerComponent,
    HeaderCellComponent,
    TypeIconPipe,
    StatusHTMLPipe,
    InputFieldsComponent,
    DateRangePickerComponent,
    TypeheadDropdownComponent,
    TextBoxComponent,
    ProgressChipsComponent,
    TagsComponent,
    FormatNumberPipe,
    FilterComponent,
    MultiSelectCheckboxDropdownComponent,
    SingleDatePickerComponent,
    FormArrayComponent,
    MultiSelectTypeheadDropDownComponent
  ],
  imports: [
    CommonModule,
    NgxDatatableModule,
    ReactiveFormsModule,
    BsDatepickerModule.forRoot(),
  ],
  exports: [
    CommonDatatableComponent,
    InputFieldsComponent,
    FormatNumberPipe,
    FormArrayComponent
  ],
  providers: [
    FormatNumberPipe
  ]
})
export class SharedModuleModule { }
