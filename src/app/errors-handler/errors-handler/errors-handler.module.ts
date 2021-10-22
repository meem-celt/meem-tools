import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ErrorHandlerComponent } from './error-handler/error-handler/error-handler.component';
import { CoreRoutingModule } from 'src/app/core-module/core-routing.module';
import { SharedModuleModule } from 'src/app/shared-module/shared-module.module';
import { ReactiveFormsModule } from '@angular/forms';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { SnackbarModule } from 'src/app/snackbar/snackbar.module';
import { CommonPaneModule } from 'src/app/common-pane/common-pane.module';
import { WarningsComponent } from './warnings/warnings.component';
import { ErrorsComponent } from './errors/errors.component';



@NgModule({
  declarations: [ErrorHandlerComponent, WarningsComponent,ErrorsComponent],
  imports: [
    CommonModule,
    CoreRoutingModule,
    SharedModuleModule,
    ReactiveFormsModule,
    AccordionModule.forRoot(),
    TabsModule.forRoot(),
    TooltipModule.forRoot(),
    SnackbarModule,
    CommonPaneModule
  ],
  exports: [ErrorHandlerComponent],
})
export class ErrorsHandlerModule { }
