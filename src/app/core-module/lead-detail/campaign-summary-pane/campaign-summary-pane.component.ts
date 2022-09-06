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
  @Input() reload: number;

  data: any;
  count=0;
  filters: {} = {};
  uiElement = 'campaignSummary';
  searchText: string="";
  searchInput = false;
  searchShowable: boolean =  true;
  private subject: Subject<any> = new Subject();
  loaded = false;
  constructor(private service: ApiService) { }
  
  ngOnInit() {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
      // this.searchFilter(searchTextValue);
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes?.id?.currentValue || changes?.reload?.currentValue) {
      const id = changes?.id?.currentValue || this.id;
      this.getData(id)
    }
  }

  getData(id) {
    // this.filters['status'] = 'Live,Completed,Paused';
    this.filters['lead'] = id;
    this.filters['fields'] = 'id,name,object_state';
    // Reset all data
    this.data = [];
    this.count = 0;
    let url = '';
    this.service.getCampaign(url,this.filters).subscribe(result => {
      this.data = result.results;
      this.loaded = true;
      this.count = this.data.length;
    });
  }

  onKeyUp(searchTextValue: string) {
    this.subject.next(searchTextValue)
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
      let index = data.findIndex((obj: any) => obj.key === 'live' || obj.key === 'paused' || obj.key === 'completed');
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
