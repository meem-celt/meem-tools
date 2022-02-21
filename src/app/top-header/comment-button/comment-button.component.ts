import { Component, OnInit } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { Utility } from 'src/app/_helper/utils';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';

@Component({
  selector: 'app-comment-button',
  templateUrl: './comment-button.component.html',
  styleUrls: ['./comment-button.component.scss']
})
export class CommentButtonComponent implements OnInit {
  comments: any;
  activeUrl: any;
  id: any;
  enableButton: boolean = false;
  buttonConfig = 'commentsPane';
  config: any;
  toolTip: string;
  enlargePane:boolean;
  constructor(private dataShare: DataShareService, private router: Router,
    private pageConfig: PageComponentActionsService) {
      this.router.events.forEach((event:any) => {
        if (event instanceof NavigationEnd) {
          [this.activeUrl, this.id] = Utility.getIdAndUrl(event.url.split("?")[0]);
           this.toggleCommentsButton();
        }
    });

  }

  ngOnInit(): void {
    this.comments = true;
    [this.activeUrl, this.id] = Utility.getIdAndUrl(this.router.url.split("?")[0]);
    this.toggleCommentsButton();
  }

  openCommentsPane() {
    this.dataShare.toggleCommonSidePaneState({ isOpened: true, activeURL: this.router.url, config: this.config, enlargePane:this.enlargePane, paneType: 'HitoryPane', globalName:"Comments" });
  }

  toggleCommentsButton() {
    this.pageConfig.getButtonConfig(this.buttonConfig).subscribe(async result => {
      let config = result.reverse().find(ele => ele['identifier'].includes(ele['identifier'].find(el => el['name'] == this.activeUrl)));
      if (config && config.type) {
        this.config = config;
        this.toolTip = config['meta'] ? config['meta']['title'] ? config['meta']['title'] : config.name : config.name;
        this.enlargePane = config['meta'] ? config['meta']['enlargePane'] ? config['meta']['enlargePane'] : false : false;
        this.enableButton = true;
      } else {
        this.enableButton = false;
      }
    })
  }
}
