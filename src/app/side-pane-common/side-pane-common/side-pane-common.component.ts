import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router, Event, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-side-pane-common',
  templateUrl: './side-pane-common.component.html',
  styleUrls: ['./side-pane-common.component.scss']
})
export class SidePaneCommonComponent {
  leadApprovalToggle: boolean;
  leadClickName: string;
  leadClickId: string;
  summaryPaneTab;
  isPackage = false;

  constructor(private dataShare: DataShareService,
    private router: Router) {
    this.dataShare.getApprovalPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.leadApprovalToggle = result['isOpened'];
        this.leadClickId = result['id'];
        this.leadClickName = result['name'];
        this.summaryPaneTab = result['tab'];
        this.isPackage = result['isPackage'];
        if (result['isOpened']) {
          document.querySelector("body").style.overflow = "hidden";
        } else {
          document.querySelector("body").style.overflow = "auto";
        }
      }
    });

    this.router.events.subscribe((event: Event) => {
      if (event instanceof NavigationEnd) {
        this.leadApprovalToggle = false;
      }
    });
  }

}
