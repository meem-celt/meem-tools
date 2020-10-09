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
          }, 500);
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
            }, 500);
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
        result = [{ "name": "Gillette Venus 6sec Del NCR Value Add Sept Oct 19 CPM", "id": 2178, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Gillette Venus 6sec Mum Value Add Sept Oct 19 CPM", "id": 2177, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Gillette Venus 6sec Chen Value Add Sept Oct 19 CPM", "id": 2176, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Gillette Venus 6sec BGLR Value Add Sept Oct 19 CPM", "id": 2175, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Gillette Venus 6sec pune Value Add Sept Oct 19 CPM", "id": 2174, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Gillette Venus 6sec KOL Value Add Sept Oct 19 CPM", "id": 2173, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Gillette Venus 6sec Kochi Value 2 Add Sept Oct 19 CPM", "id": 2172, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Tik Tok Headliner Native App 30 Oct 19", "id": 2171, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Tik Tok Headliner Native PWA 30 Oct 19", "id": 2170, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "BB HELO 2 Native Oct 19 CPM", "id": 2169, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "BB HELO 2 Video VA Oct 19 CPM", "id": 2168, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Tik Tok headliner Non Native App 30Oct19", "id": 2167, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "Tik Tok Headliner Desktop 30 Oct 19", "id": 2166, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "Inhouse Bigg boss S13 Non Native app Headliner 26Oct19", "id": 2165, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Manyavar_Diwali AB 10Sec Male_Oct19_CPM", "id": 2164, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "CP-01149766_Tecno_Mobile_PG_Oct19_CPM", "id": 2163, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Inhouse Bigg boss S13 PWA Headliner 26Oct19", "id": 2162, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "Inhouse Bigg boss S13 Native app Headliner 26Oct19", "id": 2161, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Inhouse Bigg boss S13 Desktop Headliner 26Oct19", "id": 2160, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Manyavar_Diwali AB 10Sec Female_Oct19_CPM", "id": 2159, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "TIDE IVIDEO Pune Value Add OCT 2019 CPM", "id": 2158, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "TIDE IVIDEO Mumbai Value Add OCT 2019 CPM", "id": 2157, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Gillette Venus 6sec Kochi Value Add Sept Oct 19 CPM", "id": 2156, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Vivo_V17Pro_Diwali Oct19 CPCV", "id": 2155, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Cadburys Celebration Native App Headliner 25OCT19", "id": 2154, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "Cadburys Celebration PWA Headliner 25OCT19", "id": 2153, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Cadburys Celebration Desktop Headliner 25OCT19", "id": 2152, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "PANTENE ivideo All India Oct 19 CPM", "id": 2151, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Cadburys Celebration Non Native App Headliner 25OCT19", "id": 2150, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "CP-01114879 Voot Himalaya NGKFC PG Oct19 CPM_5204481278", "id": 2149, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }]
        this.deliveryData = result;
        setTimeout(() => {
         this.goalDetailDataFetch = true;
        }, 500);
      });
  }
}