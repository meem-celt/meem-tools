import { Component, Input, SimpleChanges, OnInit, OnChanges, ChangeDetectorRef } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { bottomHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { Utility } from 'src/app/_helper/utils';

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
  config: any;

  constructor(
    private preferences: PrefrencesService,
    private service: ApiService,
    private cdr: ChangeDetectorRef,
    private dataShare: DataShareService) {
      this.preferences.getPreferences().subscribe(result => {
        const index = result.findIndex(x => x['name'] === "campaign_summary_pane_config");
        this.config = index > -1 && result[index] && result[index]['value'] ? result[index]['value'] : null;
      });
    }
  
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
    if (!this.config) {
      return;
    }
    this.filters[this.param] = id;
    this.filters['fields'] = this.config['fields'];
    this.filters["states_dict__parent_object_state__in"] = Object.keys(this.config['objects_states']);
    this.data = [];
    this.count = 0;
    let url = '';
    this.service.getCampaign(url, this.filters).subscribe(result => {
      this.data = result.results;
      this.data.forEach(el => { el["color"] = this.config['objects_states'][Utility.getValueFromInfiniteDepth("states_dict__parent_object_state", el)]});
      this.loaded = true;
      this.count = this.data.length;
      this.cdr.detectChanges();
    });
  }

  onKeyUp(searchTextValue: any) {
    this.subject.next(searchTextValue.target.value)
  }

  getFilterCount(filterData: Array<any>) {
    const length = filterData[0] !== -1 ? filterData.length : 0;
    return length;
  }

  ngOnDestroy(): void {
    this.reloadSubscription.unsubscribe();
  }
}
