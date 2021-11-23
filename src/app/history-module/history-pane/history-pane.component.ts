import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { CommonDatashareService } from '../history-service/common-datashare.service';

@Component({
  selector: 'app-history-pane',
  templateUrl: './history-pane.component.html',
  styleUrls: ['./history-pane.component.scss']
})
export class HistoryPaneComponent implements OnInit {

  constructor(private historyDataShare: CommonDatashareService,
    private router: Router) {
      this.historyDataShare.getHistoryPane().subscribe(res => {
        console.log(res)
         if(res && res['isOpened']) {
 
         }
      });
     }

  ngOnInit(): void {
    console.log("wdbh")
  }


  closeNav() {
    this.historyDataShare.toggleHistoryPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }
}
