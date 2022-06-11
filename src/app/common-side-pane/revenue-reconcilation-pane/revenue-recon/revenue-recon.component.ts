import { Component, OnChanges, Input, SimpleChanges, EventEmitter, Output, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-revenue-recon',
  templateUrl: './revenue-recon.component.html',
  styleUrls: ['./revenue-recon.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class RevenueReconComponent implements OnChanges {
  @Output() public cancelTrigger = new EventEmitter<any>();
  @Input() pageId: number;
  @Input() contextName: string;
  @Input() goalId: string;
  @Input() leadName: string;
  pageName;
  totalRevenueData;
  monthlyRevenueData;
  goalReconData
  param = 'leadID';
  revenueDataFetch = false;
  goalDetailDataFetch = false;
  currencyFormat: string;
  locale = 'en-US';
  decimalPlaces = 2;
  api;
  @ViewChild('reconRevenueRef') reconRevenueRef: ElementRef;
  revenueReconHeight;

  constructor(private service: ApiService, private preference: PrefrencesService, private cdr: ChangeDetectorRef) {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.contextName && changes.contextName.currentValue) {
      this.pageName = changes.contextName.currentValue;
      if (this.pageName === 'Lead') {
        this.service.getLeadReconReport(this.pageId).subscribe(res => {
          this.totalRevenueData = res.totalRevenueData;
          this.monthlyRevenueData = res.monthlyRevenueData;
          this.revenueDataFetch = true;
          this.api = 'getGoalListByLead';
          this.cdr.detectChanges();
        });

      } else if (this.pageName === 'Campaign') {
        this.service.getCampaignReconReport(this.pageId).subscribe(res => {
          this.totalRevenueData = res.totalRevenueData;
          this.monthlyRevenueData = res.monthlyRevenueData;
          this.revenueDataFetch = true;
          this.api = 'getGoalListByCamapign';
          this.cdr.detectChanges();
        });

      } else {
        this.getGoalReconData(this.pageId);
      }
    }
  }

  getMaxCurrency(data) {
    let max;
    if (data && data.totalDeliveredRevenue && data.totalGrossDeliveredRevenue && data.totalBookedRevenue) {
      max = Math.max.apply(null, [data.totalDeliveredRevenue, data.totalGrossDeliveredRevenue, data.totalBookedRevenue]);
    } else if (data && data.bookedRevenue && data.deliveredRevenue && data.grossDeliveredRevenue) {
      max = Math.max.apply(null, [data.bookedRevenue, data.deliveredRevenue, data.grossDeliveredRevenue]);
    }
    max = NumberFormat.nFormatter(max, this.decimalPlaces ? this.decimalPlaces : 2, this.locale);
    return max && max.hasOwnProperty('si') ? max['si'] : null;
  }

  getGoalReconData(pageId) {
    this.service.getGoalReconReport(pageId).subscribe(res => {
      if (res) {
        this.goalReconData = res;
        this.totalRevenueData = res.totalRevenueData;
        this.monthlyRevenueData = res.monthlyRevenueData;
        setTimeout(() => {
          this.revenueDataFetch = true;
          this.goalDetailDataFetch = true;
          this.cdr.detectChanges();
        }, 200);
      }
    });
  }

  valueChangeDetect(event) {
    if (event) {
      this.revenueDataFetch = false;
      this.goalDetailDataFetch = false;
      this.getGoalReconData(this.pageId);
    }
  }

  cancel() {
    this.cancelTrigger.emit(false);
  }

  setReconHeight() {
    if(this.reconRevenueRef && this.reconRevenueRef.nativeElement) {
      let targetStyle = window.getComputedStyle(this.reconRevenueRef.nativeElement, null);
      this.revenueReconHeight =  parseInt(targetStyle.getPropertyValue("height").split('p')[0]);
    }
  }
}
