import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { Subject } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-revenue-recon-info',
  templateUrl: './revenue-recon-info.component.html',
  styleUrls: ['./revenue-recon-info.component.scss']
})
export class RevenueReconInfoComponent implements OnInit {
  data = [{"deliveredRevenue": "40 CR", "bookedRevenue": "20 CR", "grossDeliveredRevenue": "10 CR", 'month': 'Total'},
  {"deliveredRevenue": "40 CR", "bookedRevenue": "20 CR", "grossDeliveredRevenue": "10 CR", 'month': 'July'},
  {"deliveredRevenue": "40 CR", "bookedRevenue": "20 CR", "grossDeliveredRevenue": "10 CR", 'month': 'June'}];
  @Input() pageId: number;
  deliveryData = [];
	stateData = {"On Track": 0, "Over Performing": 0, "At Risk": 0};
	originalOrder = (): number => {return 0;}
	bookedRevenue = 0;
  deliveredRevenue = 0;
  count;
  param = 'leadID';
  searchText: string = "";
  searchInput = false;
  uiElement = 'channels';
  searchShowable: boolean =  true;
  campaignData;
  private subject: Subject<any> = new Subject();
  filters = {};
  constructor(private service: ApiService,  private dataShare: DataShareService, private router: Router) { }

  ngOnInit(): void {
    this.filters['status'] = 'Live,Completed,Paused';
    this.filters['lead__advertiser'] = '123';
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
      // this.searchFilter(searchTextValue);
    });
    // this.data = [{"deliveredRevenue": "2,00,29,000.00", "bookedRevenue": "69,17,43,13,537.40", "grossDeliveredRevenue": "2,00,32,000.00", 'month': 'Today'},
    // {"deliveredRevenue": "2,00,29,000.00", "bookedRevenue": "69,17,43,13,537.40", "grossDeliveredRevenue": "2,00,32,000.00", 'month': 'July'},
    // {"deliveredRevenue": "2,00,29,000.00", "bookedRevenue": "69,17,43,13,537.40", "grossDeliveredRevenue": "2,00,32,000.00", 'month': 'June'}]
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
				for (let i=0; i<result.length; i++) {
					if (result[i].state.includes("At Risk")) {
						this.stateData["At Risk"] += 1;
						result[i].state = "At Risk";
					}
					if (result[i].state.includes("Over Performing")) {
						this.stateData["Over Performing"] += 1;
						result[i].state = "Over Performing";
					}
					if (result[i].state.includes("On Track")) {
						this.stateData["On Track"] += 1;
						result[i].state = "On Track";
					}
					this.bookedRevenue += result[i].bookedRevenue
					this.deliveredRevenue += result[i].deliveredRevenue

				}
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

	getPercentage(bookedRevenue, deliveredRevenue){
		return Math.round((bookedRevenue/deliveredRevenue) * 100).toString().concat("%");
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

  onClick(goalId,goalName) {
    this.dataShare.toggleRevenueReconcilationPane({'isOpened': false, 'activeURL': this.router.url});
    this.dataShare.toggleRevenueReconcilationEditPane({'isOpened': true, 'activeURL': this.router.url , 'id' : goalId , 'name' : goalName});
  }

}
