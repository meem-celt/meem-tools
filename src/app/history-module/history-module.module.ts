import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModuleModule } from '../shared-module/shared-module.module';
import { ModalModule } from 'ngx-bootstrap/modal';
import { NgxFileDropModule } from 'ngx-file-drop';
import { CoreModule } from '../core-module/core.module';
import { SnackbarModule } from '../snackbar/snackbar.module';
import { HistoryPaneComponent } from './history-pane/history-pane.component';
import { HistoryDatashareService } from './history-service/history-datashare.service';
import { PushHistoryComponent } from './history-pane/push-history/push-history.component';
import { ContextualPushHistoryComponent } from './history-pane/push-history/contextual-push-history/contextual-push-history.component';
import { GlobalPushHistoryComponent } from './history-pane/push-history/global-push-history/global-push-history.component';
import { AccordionModule } from 'ngx-bootstrap/accordion';
import { DebugLogMeassageComponent } from './history-pane/push-history/debug-log-meassage/debug-log-meassage.component';
import { ApiService } from '../_services/api.service';
import { RouterModule } from '@angular/router';
import { ContextualLevelPushHistoryComponent } from './history-pane/push-history/contextual-push-history/contextual-level-push-history/contextual-level-push-history.component';
import { HistoryLoaderComponent } from './history-loader/history-loader.component';
import { FilterPipe } from '../_pipes/filter/filter.pipe';
import { IconHtmlPipe } from '../shared-module/_pipes/icon-html/icon-html.pipe';



@NgModule({
  declarations: [HistoryPaneComponent, GlobalPushHistoryComponent, ContextualPushHistoryComponent, PushHistoryComponent, DebugLogMeassageComponent, ContextualLevelPushHistoryComponent, HistoryLoaderComponent],
  imports: [
    CommonModule,
    SharedModuleModule,
    SnackbarModule,
    ModalModule.forRoot(),
    AccordionModule.forRoot(),
    NgxFileDropModule,
    CoreModule,
    RouterModule
  ],
  exports: [HistoryPaneComponent],
  providers: [HistoryDatashareService, ApiService, FilterPipe, IconHtmlPipe]
})
export class HistoryModule { }
