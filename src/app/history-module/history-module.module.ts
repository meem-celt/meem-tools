import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { ModalModule } from 'ngx-bootstrap/modal';
import { NgxFileDropModule } from 'ngx-file-drop';
import { CoreModule } from '../core-module/core.module';
import { SnackbarModule } from '../snackbar/snackbar.module';
import { HistoryPaneComponent } from './history-pane/history-pane.component';
import { CommonDatashareService } from './history-service/common-datashare.service';



@NgModule({
  declarations: [HistoryPaneComponent],
  imports: [
    CommonModule,
    SharedModuleModule,
    SnackbarModule,
    ModalModule.forRoot(),
    NgxFileDropModule,
    CoreModule
  ],
  providers: [CommonDatashareService],
})
export class HistoryModule { }
