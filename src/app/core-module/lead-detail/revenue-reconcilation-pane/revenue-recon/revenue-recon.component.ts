import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Subject } from 'rxjs/internal/Subject';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';
import { topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-revenue-recon',
  templateUrl: './revenue-recon.component.html',
  styleUrls: ['./revenue-recon.component.scss'],
  animations: [topHalfLoadingAnimation]
})
export class RevenueReconComponent implements OnInit {
  @Input() pageId: number;
  @Input() contextName: string;
  @Input() goalId: string;
  @Input() leadName: string;
  pageName;
  deliveryData = [];
  stateData = { "On Track": 0, "Over Performing": 0, "At Risk": 0 };
  originalOrder = (): number => { return 0; }
  bookedRevenue = 0;
  deliveredRevenue = 0;
  count;
  totalRevenueData;
  monthlyRevenueData;
  goalReconData
  searchText: string = "";
  searchInput = false;
  uiElement = 'channels';
  searchShowable: boolean = true;
  campaignData;
  param = 'leadID';
  revenueDataFetch = false;
  goalDetailDataFetch = false;
  private subject: Subject<any> = new Subject();
  filters = {};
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
        this.getData(this.pageId);
      } else {
        this.service.getGoalReconReport(this.pageId).subscribe(res => {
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
    }
  }

  revenueNumberFormatting() {
    //  /* Number Formatting */
    let max = Math.max.apply(null, [this.totalRevenueData.totalDeliveredRevenue, this.totalRevenueData.totalGrossDeliveredRevenue, this.totalRevenueData.totalBookedRevenue]);
    max = NumberFormat.nFormatter(max, 2, 'en-US');
    this.totalRevenueData.totalDeliveredRevenue = Number(NumberFormat.nFormatter(this.totalRevenueData.totalDeliveredRevenue, 2, 'en-US', max.si)) + ' ' + max.symbol;
    this.totalRevenueData.totalGrossDeliveredRevenue = Number(NumberFormat.nFormatter(this.totalRevenueData.totalGrossDeliveredRevenue, 2, 'en-US', max.si)) + ' ' + max.symbol;
    this.totalRevenueData.totalBookedRevenue = Number(NumberFormat.nFormatter(this.totalRevenueData.totalBookedRevenue, 2, 'en-US', max.si)) + ' ' + max.symbol;

    this.monthlyRevenueData.forEach(revenueData => {
      let max = Math.max.apply(null, [revenueData.bookedRevenue, revenueData.deliveredRevenue, revenueData.grossDeliveredRevenue]);
      max = NumberFormat.nFormatter(max, 2, 'en-US');
      revenueData.bookedRevenue = Number(NumberFormat.nFormatter(revenueData.bookedRevenue, 2, 'en-US', max.si)) + ' ' + max.symbol;
      revenueData.deliveredRevenue = Number(NumberFormat.nFormatter(revenueData.deliveredRevenue, 2, 'en-US', max.si)) + ' ' + max.symbol;
      revenueData.grossDeliveredRevenue = Number(NumberFormat.nFormatter(revenueData.grossDeliveredRevenue, 2, 'en-US', max.si)) + ' ' + max.symbol;
    });
  }

  getData(id) {
    const queryString = '&'.concat(this.param, '=', id.toString());
    this.service.getGoalDeliveryData(queryString)
      .subscribe((result: any) => {
        this.deliveryData = result;
        setTimeout(() => {
         this.goalDetailDataFetch = true;
        }, 500);
      });
  }
}