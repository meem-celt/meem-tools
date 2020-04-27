import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-advertiser-campaign-pane',
  templateUrl: './advertiser-campaign-pane.component.html',
  styleUrls: ['./advertiser-campaign-pane.component.scss']
})
export class AdvertiserCampaignPaneComponent {
  @Input() id;
  data: any;
  count = 0;
  searchText: string = "";
  searchInput = false;
  constructor(private service: ApiService, private dataShare: DataShareService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.id && changes.id.currentValue !== undefined) {
      this.service.getAdvertiserSummary(changes.id.currentValue).subscribe((res: any) => {
        const campainData = res.results;
        this.data = this.dataShare.setCampaignDataState(campainData).data;
        this.count = this.dataShare.setCampaignDataState(campainData).totalCount;
      });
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
