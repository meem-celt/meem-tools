import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Subject } from 'rxjs/internal/Subject';
import { debounceTime } from 'rxjs/operators';
import { constructor, data } from 'jquery';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-revenue-recon',
  templateUrl: './revenue-recon.component.html',
  styleUrls: ['./revenue-recon.component.scss']
})
export class RevenueReconComponent implements OnInit {
  data = [{"deliveredRevenue": "40 CR", "bookedRevenue": "20 CR", "grossDeliveredRevenue": "10 CR", 'month': 'Total'},
  {"deliveredRevenue": "40 CR", "bookedRevenue": "20 CR", "grossDeliveredRevenue": "10 CR", 'month': 'July'},
  {"deliveredRevenue": "40 CR", "bookedRevenue": "20 CR", "grossDeliveredRevenue": "10 CR", 'month': 'June'}];
  @Input() pageId: number;
  @Input() contextName: string;
  @Input() goalId: string;
  pageName;
  deliveryData = [];
	stateData = {"On Track": 0, "Over Performing": 0, "At Risk": 0};
	originalOrder = (): number => {return 0;}
	bookedRevenue = 0;
  deliveredRevenue = 0;
  count;

  searchText: string = "";
  searchInput = false;
  uiElement = 'channels';
  searchShowable: boolean =  true;
  campaignData;
  private subject: Subject<any> = new Subject();
  filters = {};
  constructor(private service: ApiService) { }

  ngOnInit(): void {
    // this.data = [{"deliveredRevenue": "2,00,29,000.00", "bookedRevenue": "69,17,43,13,537.40", "grossDeliveredRevenue": "2,00,32,000.00", 'month': 'Today'},
    // {"deliveredRevenue": "2,00,29,000.00", "bookedRevenue": "69,17,43,13,537.40", "grossDeliveredRevenue": "2,00,32,000.00", 'month': 'July'},
    // {"deliveredRevenue": "2,00,29,000.00", "bookedRevenue": "69,17,43,13,537.40", "grossDeliveredRevenue": "2,00,32,000.00", 'month': 'June'}]
  }
  
  ngOnChanges(changes: SimpleChanges) {
    if (changes.contextName && changes.contextName.currentValue) {
      this.pageName =  changes.contextName.currentValue;
    }
  }
}