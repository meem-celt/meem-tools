import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-recon-history',
  templateUrl: './recon-history.component.html',
  styleUrls: ['./recon-history.component.scss']
})
export class ReconHistoryComponent implements OnInit {
  @Input() pageId;
  @Input() contextName;

  constructor(private api: ApiService,
    private dataShare: DataShareService, private router: Router,) { }
  ngOnInit(): void { }



  ngOnChanges(changes: SimpleChanges) {
    if (changes.pageId && changes.pageId.currentValue) {
      console.log(changes)
    }
  }

  goalReconHistory(id) {
    this.dataShare.toggleRevenueReconcilationEditPane({'isOpened': true, 'activeURL': this.router.url , 'id' : id , 'name' : 'Bigg Boss Marathi S2 Sponsorship Slate June19', 'tab' : '2'});
    this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': false, 'activeURL': this.router.url, 'id': null });
  }
}