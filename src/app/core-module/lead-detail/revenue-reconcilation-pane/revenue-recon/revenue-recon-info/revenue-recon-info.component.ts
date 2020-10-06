import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { Subject } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { debounceTime } from 'rxjs/operators';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-revenue-recon-info',
  templateUrl: './revenue-recon-info.component.html',
  styleUrls: ['./revenue-recon-info.component.scss']
})
export class RevenueReconInfoComponent implements OnInit {
  @Input() pageId: number;
  @Input() leadName: number;
  deliveryData = [];
  originalOrder = (): number => { return 0; }
  bookedRevenue = 0;
  deliveredRevenue = 0;
  count;
  param = 'leadID';
  searchText: string = "";
  searchInput = false;
  uiElement = 'channels';
  searchShowable: boolean = true;
  campaignData;
  private subject: Subject<any> = new Subject();
  filters = {};
  data;
  constructor(private service: ApiService, private dataShare: DataShareService, private router: Router) { }

  ngOnInit(): void {
    this.filters['status'] = 'Live,Completed,Paused';
    this.filters['lead__advertiser'] = '123';
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
      // this.searchFilter(searchTextValue);
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.pageId && changes.pageId.currentValue) {
      this.getData(changes.pageId.currentValue);
    }
  }
  getData(id) {
    const queryString = '&'.concat(this.param, '=', id.toString());
    this.service.getGoalDeliveryData(queryString)
      .subscribe((result: any) => {
        this.deliveryData = result;
        this.count = result.length;
      });
  }

  getPercentage(bookedRevenue, deliveredRevenue) {
    return Math.round((bookedRevenue / deliveredRevenue) * 100).toString().concat("%");
  }

  onKeyUp(searchTextValue: string) {
    this.subject.next(searchTextValue);
  }

  getFilterData() {
    // Reset all data
    this.data = [];
    this.count = 0;
    // this.service.getCampaignSummary(this.filters).subscribe(result => {
    //   this.data = result;
    //   this.count = this.data.length;
    // });
  }

  onClick(goalId, goalName) {
    this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': false, 'activeURL': this.router.url });
    this.dataShare.toggleRevenueReconcilationEditPane({
      'isOpened': true, 'activeURL': this.router.url,
      'id': goalId, 'name': goalName, 'leadId': this.pageId, 'leadName': this.leadName
    });
  }

}