import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TooltipModule } from 'ngx-bootstrap/tooltip';


import { NewsFeedSidepaneComponent } from './news-feed-sidepane/news-feed-sidepane.component';

import { SharedModuleModule } from '../shared-module/shared-module.module';
// import { FlyoutModule } from 'ngx-flyout';

@NgModule({
  declarations: [
    NewsFeedSidepaneComponent    
  ],
  imports: [
    CommonModule,
    TooltipModule,
    SharedModuleModule
    // FlyoutModule
  ],

  exports:[
    NewsFeedSidepaneComponent,
    // FlyoutModule
  ]
})
export class NewsFeedModule { }
