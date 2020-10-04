import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-top-half-action',
  templateUrl: './top-half-action.component.html',
  styleUrls: ['./top-half-action.component.scss']
})
export class TopHalfActionComponent implements OnInit {
  id: number;
  revenueReconcilationToggle: boolean;
  revenueReconcilationEditToggle: boolean;
  leadDetailInfo: any;
  contextualPageName: string;
  goalClickName :String;
  reconEditTab;
  reconTab;
  goalClickId: number;
  constructor(
    private router: Router,
    private dataShare: DataShareService,
  ) {   }

  ngOnInit(): void {
  }

  toggleRevenueReconcilation() {
    this.dataShare.toggleRevenueReconcilationPane({'isOpened': true, 'activeURL': this.router.url});
  }

}
