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
      this.campaignData = this.dataShare.setCampaignDataState(changes.data.currentValue);
      this.data = this.campaignData.data;
      this.count = this.campaignData.totalCount;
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
    this.service.getCampaignSummary(this.filters).subscribe(result => {
      this.data = result;
      this.count = this.data.length;
    });
  }

  getFilterCount(filterData) {
    const length = filterData[0] !== -1 ? filterData.length : 0;
    return length;
  }
}