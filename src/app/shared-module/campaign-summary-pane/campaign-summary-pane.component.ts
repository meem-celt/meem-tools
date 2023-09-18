import { Component, Input, SimpleChanges, OnInit, OnChanges, ChangeDetectorRef } from '@angular/core';
import { Subject, Subscription, lastValueFrom } from 'rxjs';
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
  data: any = [];
  count = 0;
  filters = {};
  searchText = '';
  searchInput = false;
  subject: Subject<string> = new Subject();
  loaded = false;
  reloadSubscription: Subscription;

  constructor(
    private service: ApiService,
    private cdr: ChangeDetectorRef,
    private dataShare: DataShareService) {}
  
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
    this.filters['fields'] = "id,name,states_dict";
    this.filters["states_dict__parent_object_state__in"] = "";
    this.filters["noPagination"] = true;
    this.count = 0;
    lastValueFrom(this.service.getBaseURL('core/campaign/?' + this.service.toQueryParams(this.filters))).then(result => {
      this.data = result;
      this.loaded = true;
      this.count = this.data.length;
      this.cdr.detectChanges();
    });
  }

  onKeyUp(searchTextValue: any) {
    this.subject.next(searchTextValue.target.value)
  }

  getFilterCount(filterData: Array<any>) {
    return filterData[0] !== -1 ? filterData.length : 0;
  }

  ngOnDestroy(): void {
    this.reloadSubscription.unsubscribe();
  }
}