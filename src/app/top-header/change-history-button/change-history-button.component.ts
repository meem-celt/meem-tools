import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-change-history-button',
  templateUrl: './change-history-button.component.html',
  styleUrls: ['./change-history-button.component.scss']
})
export class ChangeHistoryButtonComponent implements OnInit {

  constructor(private router: Router,
    private dataShare: DataShareService) { }

  ngOnInit(): void {
  }

  openHistoryPane() {
    this.dataShare.toggleHistoryPane({ 'isOpened': true, 'activeURL': this.router.url });
  }
}

