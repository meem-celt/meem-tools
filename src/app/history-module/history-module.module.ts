import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { ModalModule } from 'ngx-bootstrap/modal';
import { NgxFileDropModule } from 'ngx-file-drop';
import { CoreModule } from '../core-module/core.module';
import { SnackbarModule } from '../snackbar/snackbar.module';
import { HistoryPaneComponent } from './history-pane/history-pane.component';
import { HistoryDatashareService } from './history-service/history-datashare.service';
import { GlobalPushHistoryComponent } from './history-pane/global-push-history/global-push-history.component';



@NgModule({
  declarations: [HistoryPaneComponent, GlobalPushHistoryComponent],
  imports: [
    CommonModule,
    SharedModuleModule,
    SnackbarModule,
    ModalModule.forRoot(),
    NgxFileDropModule,
    CoreModule
  ],
  exports: [HistoryPaneComponent],
  providers: [HistoryDatashareService]
})
export class HistoryModule { }
