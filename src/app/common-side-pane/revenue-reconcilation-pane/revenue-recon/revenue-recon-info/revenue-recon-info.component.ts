import { Component, OnInit, Input, SimpleChanges, OnChanges, HostListener } from '@angular/core';
import { Subject } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { debounceTime } from 'rxjs/operators';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import {  bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';

@Component({
  selector: 'app-revenue-recon-info',
  templateUrl: './revenue-recon-info.component.html',
  styleUrls: ['./revenue-recon-info.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class RevenueReconInfoComponent implements OnInit, OnChanges {
  @Input() pageId: number;
  @Input() leadName: number;
  @Input() pageName;
  @Input() api;
  @Input() revenueReconHeight;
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
  deliveryData = [];
  goalDetailDataFetch = false;
  scrollLoader = false;;
  startHistory = 0;
  params = {
    'start': 0
  }
  locale = 'en-US';
  decimalPlaces = 2;
  toolTipReconciliationData;
  constructor(private service: ApiService, private dataShare: DataShareService, private router: Router) {
    document.documentElement.style.setProperty('--reconInfoPaneHeight', `calc(100vh - 300px)`);
   }

  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
       this.searchText = searchTextValue.target.value;
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.revenueReconHeight && changes.revenueReconHeight.currentValue) {
      document.documentElement.style.setProperty('--reconInfoPaneHeight', `calc(100vh - ${changes.revenueReconHeight.currentValue + 250}px)`);
    }

    if (changes.api && changes.api.currentValue) {
      this.getData();
    }
  }

  getData() {
    if (this.startHistory !== null && this.service?.[this.api] && this.pageId) {
      this.scrollLoader = true;
      this.service[this.api](this.pageId,this.service.toQueryParams(this.params)).subscribe(result => {
        this.count = result?.recordsTotal ? result.recordsTotal : 0;
        if (result && result.results && result.results.length > 0) {
          result.results.forEach((el) => {
            el['reconciliation'] = this.getReconciledStatus(el.reconciliationStatus);
          });
          this.deliveryData = this.deliveryData.concat(result.results);
          this.startHistory += result.results.length;
        } else {
          this.startHistory = null;
        }
        setTimeout(() => {
         this.goalDetailDataFetch = true;
        this.scrollLoader = false;
        }, 500);
      },err => {
        this.goalDetailDataFetch = true;
        this.scrollLoader = false;
      });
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
    const length = !this.searchText ? this.count : filterData[0] !== -1   ? filterData.length : 0;
    return length;
  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('recon-goal-scroll');
    if (Math.round(obj.scrollTop) === (obj.scrollHeight - obj.offsetHeight) && this.startHistory !== null) {  
      this.params['start'] = this.startHistory;
      this.getData();
    }
  }

  isNaN(data) {
    return isNaN(data) ? true : false;
  }

  getMaxCurrency(data) {
    let max;
    max = Math.max.apply(null, [data.revenue.left, data.revenue.right]);
    max = NumberFormat.nFormatter(max, this.decimalPlaces ? this.decimalPlaces : 2, this.locale);
    return max && max.hasOwnProperty('si') ? max['si'] : null;
  }

  getReconciledStatus(reconciliationStatusArr: []) {
    if(reconciliationStatusArr && Array.isArray(reconciliationStatusArr)) {
      return reconciliationStatusArr.findIndex(el => el['recon_status'] === 'Not Reconciled') > -1 ? 'Not Reconciled' : reconciliationStatusArr.findIndex(el => el['recon_status'] === 'Manually Reconciled') > -1 ? 'Manually Reconciled' : 'Auto Reconciled';
    }
  }

}