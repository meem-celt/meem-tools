import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-channels-campaign-summary-pane',
  templateUrl: './channels-campaign-summary-pane.component.html',
  styleUrls: ['./channels-campaign-summary-pane.component.scss']
})
export class ChannelsCampaignSummaryPaneComponent{
  @Input() data;
  count = 0;
  searchText: string = "";
  searchInput = false;
  constructor(private service: ApiService, private dataShare: DataShareService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.data && changes.data.currentValue !== undefined) {
      const campaignData = this.dataShare.setCampaignDataState(changes.data.currentValue);
      this.data = campaignData.data;
      this.count = campaignData.totalCount;
    }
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
}
