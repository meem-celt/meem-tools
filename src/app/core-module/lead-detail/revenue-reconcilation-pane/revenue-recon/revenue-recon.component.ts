import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Subject } from 'rxjs/internal/Subject';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { NumberFormat } from 'src/app/_utility/NumberFormat';

@Component({
  selector: 'app-revenue-recon',
  templateUrl: './revenue-recon.component.html',
  styleUrls: ['./revenue-recon.component.scss']
})
export class RevenueReconComponent implements OnInit {
  data = [{ "deliveredRevenue": "40 CR", "bookedRevenue": "20 CR", "grossDeliveredRevenue": "10 CR", 'month': 'Total' },
  { "deliveredRevenue": "40 CR", "bookedRevenue": "20 CR", "grossDeliveredRevenue": "10 CR", 'month': 'July' },
  { "deliveredRevenue": "40 CR", "bookedRevenue": "20 CR", "grossDeliveredRevenue": "10 CR", 'month': 'June' }];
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
        });
      } else {
        this.service.getGoalReconReport(this.pageId).subscribe(res => {
          if (res) {
            this.goalReconData = res;
            this.totalRevenueData = res.totalRevenueData;
            this.monthlyRevenueData = res.monthlyRevenueData;
            this.revenueNumberFormatting();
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
}