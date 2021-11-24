import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { HistoryDatashareService } from '../history-service/history-datashare.service';

@Component({
  selector: 'app-history-pane',
  templateUrl: './history-pane.component.html',
  styleUrls: ['./history-pane.component.scss']
})
export class HistoryPaneComponent implements OnInit {
  tab = 1;
  isShowDetailData = false;
  detailsData;
  constructor(private historyDataShare: HistoryDatashareService,
    private router: Router) {
    this.historyDataShare.getHistoryPane().subscribe(res => {
      if (res && res['isOpened']) {

      }
    });
  }

  ngOnInit(): void {
  }

  goToContextualHistoryTab(event) {
    if (event && event['isShowDetailsData']) {
      this.isShowDetailData = true;
      this.detailsData = event;
    }
  }

  closeNav() {
    this.historyDataShare.toggleHistoryPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }
}
