import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';

@Component({
  selector: 'app-channels-campaign-summary-pane',
  templateUrl: './channels-campaign-summary-pane.component.html',
  styleUrls: ['./channels-campaign-summary-pane.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class ChannelsCampaignSummaryPaneComponent{
  @Input() data;
  @Input() filters;
  count = 0;
  searchText: string = "";
  searchInput = false;
  uiElement = 'channels';
  searchShowable: boolean =  true;
  campaignData;
  private subject: Subject<any> = new Subject();
  constructor(private service: ApiService, private dataShare: DataShareService) { }

  ngOnInit() {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
      // this.searchFilter(searchTextValue);
    });
  }
  
  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue !== undefined) {
      this.getData();
    }
  }
  
  onKeyUp(searchTextValue: string) {
    this.subject.next(searchTextValue)
  }
  
  getBackGroundColor(data: any) {
    return this.dataShare.getBackGroundColor(data.state);
  }
  
  getTextColor(data: any) {
    return this.dataShare.getTextColor(data.state);
  }
   searchShowHide(event) {
    this.searchInput = !this.searchInput;
  }
  
  getData() {
    // Reset all data
    this.data = [];
    this.count = 0;
    let url = '';
    this.service.getCampaign(url, this.filters).subscribe(result => {
      this.data = result.results;;
      this.count = this.data.length;
    });
  }

  getStateColor(data: [], type: string) {
    if (data.length > 0) {
      if (data.find((code: any) => code.key === 'live')) {
        if (type == 'fontColor') {
          return "#00a359";
        } else {
          return "#ddfaed";
        }
      }
      else if (data.find((code: any) => code.key === 'paused')) {
        if (type == 'fontColor') {
          return "#051bc8";
        } else {
          return "#e4e7ff";
        }
      }
      else if (data.find((code: any) => code.key === 'completed')) {
        if (type == 'fontColor') {
          return "#636681";
        } else {
          return "#eeeff5";
        }
      }
    }
  }

  getStateBorder(data: []) {
    if (data.length > 0) {
      if (data.find((code: any) => code.key === 'at_risk')) {
        return 'solid 1px #ff5252';
      }
      else if (data.find((code: any) => code.key === 'on_track')) {
        return 'solid 1px #1f2232';
      }
      else if (data.find((code: any) => code.key === 'over_performing')) {
        return 'solid 1px #ffd740';
      }
    }
  }

  getObjectState(data: any) {
    if (data.length > 0) {
      let index = data.findIndex((obj: any) => obj.key === 'live' || obj.key === 'paused' || obj.key === 'completed' || obj.key === 'active');
      if (index > -1) {
        return data[index].name;
      }
    }
  }
  
  getFilterCount(filterData) {
    const length = filterData[0] !== -1 ? filterData.length : 0;
    return length;
  }
}