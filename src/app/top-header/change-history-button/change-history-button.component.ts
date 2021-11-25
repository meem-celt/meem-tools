import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HistoryDatashareService } from 'src/app/history-module/history-service/history-datashare.service';

@Component({
  selector: 'app-change-history-button',
  templateUrl: './change-history-button.component.html',
  styleUrls: ['./change-history-button.component.scss']
})
export class ChangeHistoryButtonComponent implements OnInit {

  constructor(private router: Router,
    private historyDataShare: HistoryDatashareService) { }

  ngOnInit(): void {
  }

  openHistoryPane() {
    this.historyDataShare.toggleHistoryPane({ 'isOpened': true, 'activeURL': this.router.url });
  }
}
