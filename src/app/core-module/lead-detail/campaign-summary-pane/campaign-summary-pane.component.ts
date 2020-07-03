import { Component, Input, SimpleChanges, OnChanges } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { ApiService } from '../../../_services/api.service'


@Component({
  selector: 'app-campaign-summary-pane',
  templateUrl: './campaign-summary-pane.component.html',
  styleUrls: ['./campaign-summary-pane.component.scss']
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
    // Reset all data
    this.data = [];
    this.count = 0;

    let filters = '';
    for (let key in this.filters) {
      filters = filters + key + '=' + this.filters[key] + ','; 
    }
    filters = filters.slice(0, -1);
    const queryString = '&'.concat(this.param, '=', id.toString());
    this.service.getGoalSummaryPane(queryString + '&' + filters)
      .subscribe((result: any) => {
        for (let i = 0; i < result.length; i++) {
          if (result[i].state) {
            if (result[i].state.includes("Paused")) {
              this.count += 1;
              result[i].state = "Paused";
            }
            if (result[i].state.includes("Completed")) {
              this.count += 1;
              result[i].state = "Completed";
            }
            if (result[i].state.includes("Live")) {
              this.count += 1;
              result[i].state = "Live";
            }
          }
        }
        this.data = result;
      });
  }

  onKeyUp(searchTextValue: string) {
    this.subject.next(searchTextValue)
  }

  getBackGroundColor(data: any) {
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

  getTextColor(data: any) {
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
