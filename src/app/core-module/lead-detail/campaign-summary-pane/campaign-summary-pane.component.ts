import { Component, Input, SimpleChanges, OnChanges } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { ApiService } from '../../../_services/api.service'


@Component({
  selector: 'app-campaign-summary-pane',
  templateUrl: './campaign-summary-pane.component.html',
  styleUrls: ['./campaign-summary-pane.component.scss'],
  animations: [bottomHalfLoadingAnimation]

})
export class CampaignSummaryPaneComponent implements OnChanges {
  @Input() id: number;
  @Input() param: string;

  data: any;
  count=0;
  filters: {} = {};
  uiElement = 'campaignSummary';
  searchText: string="";
  searchInput = false;
  searchShowable: boolean =  true;
  private subject: Subject<any> = new Subject();
  loaded = false;
  buyerType: string;

  constructor(private service: ApiService) { }
  
  ngOnInit() {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
      // this.searchFilter(searchTextValue);
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.id && changes.id.currentValue !== undefined) {
      this.getData(changes.id.currentValue)
    }
  }

  getData(id) {
    // this.filters['status'] = 'Live,Completed,Paused';
    this.filters['lead'] = id;
    // Reset all data
    this.data = [];
    this.count = 0;
    this.service.getLead(id.toString().concat("/"), {"fields": "buyer_type"}).subscribe(response => {
      if (response.hasOwnProperty("buyer_type")) {
        this.buyerType = response['buyer_type'];
        if (response['buyer_type'] === "campaign") {
          this.service.getCampaignSummary(this.filters).subscribe(result => {
            this.data = result;
            this.loaded = true;
            this.count = this.data.length;
          });
        } else {
          this.service.getProposal("", {"lead": id, "fields": "id,name"}).subscribe(result => {
            this.data = result.results;
            this.loaded = true;
            this.count = this.data.length;
          });
        }
      }
    });
  }

  onKeyUp(searchTextValue: string) {
    this.subject.next(searchTextValue)
  }

  getBackGroundColor(data: any) {
    if (data.hasOwnProperty("state")) {
      if (data.state == "Paused") {
        return "#e4e7ff";
      }
      else if (data.state == "Live") {
        return "#ddfaed";
      }
      else if (data.state == "Completed") {
        return "#eeeff5";
      }
    }
  }

  getTextColor(data: any) {
    if (data.hasOwnProperty("state")) {
      if (data.state == "Paused") {
        return "#051bc8";
      }
      else if (data.state == "Live") {
        return "#00a359";
      }
      else if (data.state == "Completed") {
        return "#636681";
      }
    } 
  }

  getFilterCount(filterData) {
    const length = filterData[0] !== -1 ? filterData.length : 0;
    return length;
  }
}
