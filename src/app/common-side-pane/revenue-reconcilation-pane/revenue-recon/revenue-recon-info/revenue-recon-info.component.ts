import { Component, OnInit, Input, SimpleChanges, OnChanges } from '@angular/core';
import { Subject } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { debounceTime } from 'rxjs/operators';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import {  bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
  selector: 'app-revenue-recon-info',
  templateUrl: './revenue-recon-info.component.html',
  styleUrls: ['./revenue-recon-info.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class RevenueReconInfoComponent implements OnInit, OnChanges {
  @Input() pageId: number;
  @Input() leadName: number;
  @Input() deliveryData;
  @Input() pageName;
  originalOrder = (): number => { return 0; }
  bookedRevenue = 0;
  deliveredRevenue = 0;
  count;
  param = 'leadID';
  searchText: string = "";
  searchInput = false;
  uiElement = 'recon-goal';
  searchShowable: boolean = true;
  campaignData;
  private subject: Subject<any> = new Subject();
  filters = {};
  data;
  constructor(private service: ApiService, private dataShare: DataShareService, private router: Router) { }

  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
      // this.searchFilter(searchTextValue);
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.deliveryData && changes.deliveryData.currentValue) {
      this.count = changes.deliveryData.currentValue.length;
    }
  }


  onKeyUp(searchTextValue: string) {
    this.subject.next(searchTextValue);
  }

  getFilterData() {
    // Reset all data
    this.data = [];
    this.count = 0;
  }

  onClick(goalId, goalName) {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': false });

    setTimeout(() => {
      this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': DatatableConfig.REVENUEPANE, 'id': goalId, 'goalName': goalName, 'editLevelId': this.pageId, 'editLevelName': this.leadName, 'page': 'goalDetail', 'editLevel' : this.pageName });
    }, 500);
  }

  getFilterCount(filterData) {
    const length = filterData[0] !== -1 ? filterData.length : 0;
    return length;
  }

}