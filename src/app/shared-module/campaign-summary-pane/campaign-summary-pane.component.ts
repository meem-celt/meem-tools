import { Component, Input, SimpleChanges, OnInit, OnChanges, ChangeDetectorRef } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-campaign-summary-pane',
  templateUrl: './campaign-summary-pane.component.html',
  styleUrls: ['./campaign-summary-pane.component.scss'],
  animations: [bottomHalfLoadingAnimation]
})
export class CampaignSummaryPaneComponent implements OnInit, OnChanges {
  @Input() id: number;
  @Input() param: string;
  data: any;
  count = 0;
  filters = {};
  searchText = '';
  searchInput = false;
  subject: Subject<string> = new Subject();
  loaded = false;
  reloadSubscription: Subscription;

  constructor(private service: ApiService, private cdr: ChangeDetectorRef, private dataShare: DataShareService) { }
  
  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue;
      this.cdr.detectChanges();
    });

    this.reloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result && this.id) {
        this.getData(this.id);
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.id && changes.id.currentValue !== undefined) {
      this.getData(changes.id.currentValue);
    }
  }

  getData(id: number) {
    this.filters[this.param] = id;
    this.filters['fields'] = 'id,name,object_state';
    this.data = [];
    this.count = 0;
    let url = '';
    this.service.getCampaign(url, this.filters).subscribe(result => {
      this.data = result.results;
      this.loaded = true;
      this.count = this.data.length;
      this.cdr.detectChanges();
    });
  }

  onKeyUp(searchTextValue: any) {
    this.subject.next(searchTextValue.target.value)
  }

  getStateColor(data: Array<any>, type: string) {
    if (data.length > 0) {
      if (data.find(code => code.key === 'live')) {
        if (type == 'fontColor') {
          return "#00a359";
        } else {
          return "#ddfaed";
        }
      }
      else if (data.find(code => code.key === 'paused')) {
        if (type == 'fontColor') {
          return "#051bc8";
        } else {
          return "#e4e7ff";
        }
      }
      else if (data.find(code => code.key === 'completed')) {
        if (type == 'fontColor') {
          return "#636681";
        } else {
          return "#eeeff5";
        }
      }
    }
  }

  getStateBorder(data: Array<any>) {
    if (data.length > 0) {
      if (data.find(code => code.key === 'at_risk')) {
        return 'solid 1px #ff5252';
      }
      else if (data.find(code => code.key === 'on_track')) {
        return 'solid 1px #1f2232';
      }
      else if (data.find(code => code.key === 'over_performing')) {
        return 'solid 1px #ffd740';
      }
    }
  }

  getObjectState(data: Array<any>) {
    if (data.length > 0) {
      let index = data.findIndex((obj: any) => obj.key === 'live' || obj.key === 'paused' || obj.key === 'completed');
      if (index > -1) {
        return data[index].name;
      }
    }
  }

  getFilterCount(filterData: Array<any>) {
    const length = filterData[0] !== -1 ? filterData.length : 0;
    return length;
  }

  ngOnDestroy(): void {
    this.reloadSubscription.unsubscribe();
  }
}
