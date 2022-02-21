import { Component, OnInit, Input, SimpleChanges, EventEmitter, Output } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Subject } from 'rxjs/internal/Subject';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { ReconReportsTimeConversion } from 'src/app/_utility/ReconReportsTimeConversion';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-revenue-recon',
  templateUrl: './revenue-recon.component.html',
  styleUrls: ['./revenue-recon.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class RevenueReconComponent implements OnInit {
  @Output() public cancelTrigger = new EventEmitter<any>();
  @Input() pageId: number;
  @Input() contextName: string;
  @Input() goalId: string;
  @Input() leadName: string;
  pageName;
  deliveryData = [];
  totalRevenueData;
  monthlyRevenueData;
  goalReconData
  param = 'leadID';
  revenueDataFetch = false;
  goalDetailDataFetch = false;
  currencyFormat: string;
  constructor(private service: ApiService, private preference: PrefrencesService) {
    this.preference.getPreferences().subscribe(result => {
      this.currencyFormat = result.filter(el => el['name'] == 'currency_locale')[0]['value'];
    });
  }

  ngOnInit(): void { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.contextName && changes.contextName.currentValue) {
      this.pageName = changes.contextName.currentValue;
      if (this.pageName === 'Lead') {
        this.service.getLeadReconReport(this.pageId).subscribe(res => {
          this.totalRevenueData = res.totalRevenueData;
          this.monthlyRevenueData = res.monthlyRevenueData;
          this.revenueNumberFormatting();
          setTimeout(() => {
            this.revenueDataFetch = true;
          }, 200);
        });
        this.getData(this.pageId,'getGoalListByLead');
      } else if(this.pageName === 'Campaign'){
        this.service.getCampaignReconReport(this.pageId).subscribe(res => {
          this.totalRevenueData = res.totalRevenueData;
          this.monthlyRevenueData = res.monthlyRevenueData;
          this.revenueNumberFormatting();
          setTimeout(() => {
            this.revenueDataFetch = true;
          }, 200);
        });
        this.getData(this.pageId,'getGoalListByCamapign');
      } else {
        this.getGoalReconData(this.pageId);
      }
    }
  }

  revenueNumberFormatting() {
    //  /* Number Formatting */
    let max = Math.max.apply(null, [this.totalRevenueData.totalDeliveredRevenue, this.totalRevenueData.totalGrossDeliveredRevenue, this.totalRevenueData.totalBookedRevenue]);
    max = NumberFormat.nFormatter(max, 2, 'en-US');
    if (this.totalRevenueData) {
      this.totalRevenueData.totalDeliveredRevenue = Number(NumberFormat.nFormatter(this.totalRevenueData.totalDeliveredRevenue, 2, 'en-US', max.si)) + ' ' + max.symbol;
      this.totalRevenueData.totalGrossDeliveredRevenue = Number(NumberFormat.nFormatter(this.totalRevenueData.totalGrossDeliveredRevenue, 2, 'en-US', max.si)) + ' ' + max.symbol;
      this.totalRevenueData.totalBookedRevenue = Number(NumberFormat.nFormatter(this.totalRevenueData.totalBookedRevenue, 2, 'en-US', max.si)) + ' ' + max.symbol;
    }

    if (this.monthlyRevenueData) {
      this.monthlyRevenueData.forEach(revenueData => {
        let max = Math.max.apply(null, [revenueData.bookedRevenue, revenueData.deliveredRevenue, revenueData.grossDeliveredRevenue]);
        max = NumberFormat.nFormatter(max, 2, 'en-US');
        revenueData.bookedRevenue = Number(NumberFormat.nFormatter(revenueData.bookedRevenue, 2, 'en-US', max.si)) + ' ' + max.symbol;
        revenueData.deliveredRevenue = Number(NumberFormat.nFormatter(revenueData.deliveredRevenue, 2, 'en-US', max.si)) + ' ' + max.symbol;
        revenueData.grossDeliveredRevenue = Number(NumberFormat.nFormatter(revenueData.grossDeliveredRevenue, 2, 'en-US', max.si)) + ' ' + max.symbol;
      });
    }
  }

  getData(id,api) {
    const queryString = '&'.concat(this.param, '=', id.toString());
    this.service.getGoalDeliveryData(queryString)
      this.service[api](id).subscribe(result => {
        this.deliveryData = result.results.filter(function (el) {
          if (el && el.revenue && 'left' in el.revenue) {
            let max = Math.max.apply(null, [el.revenue.left, el.revenue.right]);
            max = NumberFormat.nFormatter(max, 2, 'en-US');
            el.revenue.left = Number(NumberFormat.nFormatter(el.revenue.left, 2, 'en-US', max.si)) + ' ' + max.symbol;
            el.revenue.right = Number(NumberFormat.nFormatter(el.revenue.right, 2, 'en-US', max.si)) + ' ' + max.symbol;
          }
          el = ReconReportsTimeConversion.getTimeDifference(el, el.modified_date);
          return el;
        });
        setTimeout(() => {
         this.goalDetailDataFetch = true;
        }, 500);
      });
  }

  getGoalReconData(pageId) {
    this.service.getGoalReconReport(pageId).subscribe(res => {
      if (res) {
        this.goalReconData = res;
        this.totalRevenueData = res.totalRevenueData;
        this.monthlyRevenueData = res.monthlyRevenueData;
        this.revenueNumberFormatting();
        setTimeout(() => {
          this.revenueDataFetch = true;
          this.goalDetailDataFetch = true;
        }, 200);
      }
    });
  }

  valueChangeDetect(event) {
    if(event) {
      this.revenueDataFetch = false;
      this.goalDetailDataFetch = false;
      this.getGoalReconData(this.pageId);
    }
  }

  cancel() {
    this.cancelTrigger.emit(false);
  }
}