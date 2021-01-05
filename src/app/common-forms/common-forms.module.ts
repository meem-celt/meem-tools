import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ErrorStateComponent } from './error-state/error-state.component';



@NgModule({
  declarations: [ErrorStateComponent],
  imports: [
    CommonModule
  ],
  exports: [
    ErrorStateComponent
  ]
})
export class CommonFormsModule { }
