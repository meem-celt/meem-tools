import { Component, OnInit, Input, SimpleChanges, OnChanges } from '@angular/core';
import { ApiService } from '../../../_services/api.service'
import { bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';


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
  searchText: string="";
  searchInput = false;
  loaded = false;
  constructor(private service: ApiService) { }
  
  ngOnChanges(changes: SimpleChanges) {
    if (changes.id && changes.id.currentValue !== undefined) {
      this.getData(changes.id.currentValue)
    }
  }

  getData(id) {
    const queryString = '&'.concat(this.param, '=', id.toString());
    this.service.getGoalSummaryPane(queryString)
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
        this.loaded = true;
      });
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
  searchShowHide(event) {
    this.searchInput = !this.searchInput;
  }
}
