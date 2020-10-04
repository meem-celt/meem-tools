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
        result = [{ "name": "Gillette Venus 6sec Del NCR Value Add Sept Oct 19 CPM", "id": 2178, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Gillette Venus 6sec Mum Value Add Sept Oct 19 CPM", "id": 2177, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Gillette Venus 6sec Chen Value Add Sept Oct 19 CPM", "id": 2176, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Gillette Venus 6sec BGLR Value Add Sept Oct 19 CPM", "id": 2175, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Gillette Venus 6sec pune Value Add Sept Oct 19 CPM", "id": 2174, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Gillette Venus 6sec KOL Value Add Sept Oct 19 CPM", "id": 2173, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Gillette Venus 6sec Kochi Value 2 Add Sept Oct 19 CPM", "id": 2172, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Tik Tok Headliner Native App 30 Oct 19", "id": 2171, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Tik Tok  Headliner Native PWA 30 Oct 19", "id": 2170, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "BB HELO 2 Native Oct 19 CPM", "id": 2169, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "BB HELO 2 Video VA Oct 19 CPM", "id": 2168, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Tik Tok headliner Non Native App 30Oct19", "id": 2167, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "Tik Tok Headliner Desktop 30 Oct 19", "id": 2166, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "Inhouse Bigg boss S13 Non Native app Headliner 26Oct19", "id": 2165, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Manyavar_Diwali AB 10Sec Male_Oct19_CPM", "id": 2164, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "CP-01149766_Tecno_Mobile_PG_Oct19_CPM", "id": 2163, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Inhouse Bigg boss S13 PWA Headliner 26Oct19", "id": 2162, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "Inhouse Bigg boss S13 Native app Headliner 26Oct19", "id": 2161, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Inhouse Bigg boss S13 Desktop Headliner 26Oct19", "id": 2160, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Manyavar_Diwali AB 10Sec Female_Oct19_CPM", "id": 2159, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "TIDE IVIDEO Pune Value Add OCT 2019 CPM", "id": 2158, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "TIDE IVIDEO Mumbai Value Add  OCT 2019 CPM", "id": 2157, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Gillette Venus 6sec Kochi Value Add Sept Oct 19 CPM", "id": 2156, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Vivo_V17Pro_Diwali Oct19 CPCV", "id": 2155, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Cadburys Celebration Native App Headliner 25OCT19", "id": 2154, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["On Track", "Active"] }, { "name": "Cadburys Celebration PWA Headliner 25OCT19", "id": 2153, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["Over Performing", "Paused"] }, { "name": "Cadburys Celebration Desktop Headliner 25OCT19", "id": 2152, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "PANTENE ivideo All India Oct 19 CPM", "id": 2151, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "Cadburys Celebration Non Native App Headliner 25OCT19", "id": 2150, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }, { "name": "CP-01114879 Voot Himalaya NGKFC PG Oct19 CPM_5204481278", "id": 2149, "progress": 0, "bookedRevenue": 0, "deliveredRevenue": 0, "state": ["At Risk", "Live"] }]
        this.deliveryData = result;
        this.count = result.length;
      });
  }

  getStateColor(object: any) {
    if (object.key == 'At Risk') {
      return '#ff5252';
    }
    if (object.key == 'On Track') {
      return '#979797';
    }
    if (object.key == 'Over Performing') {
      return '#ffd740';
    }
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