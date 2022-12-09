import { Component, OnInit, Input, SimpleChanges, OnChanges, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Router } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Subject } from 'rxjs/internal/Subject';
import { debounceTime } from 'rxjs/operators';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
  selector: 'app-action-items',
  templateUrl: './action-items.component.html',
  styleUrls: ['./action-items.component.scss']
})
export class ActionItemsComponent implements OnInit,OnChanges {
  @Input() id;
  @Input() formName;
  editFormKey;
  submitingUrl;
  actionItemsArr = [];
  initialLoad = false;
  searchText: string = "";
  searchInput = false;
  searchShowable: boolean = true;
  parentEntityId;
  private subject: Subject<any> = new Subject();

  constructor(private service: ApiService, private router: Router, private dataShare: DataShareService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes && changes.id && changes.id.currentValue !== undefined) {
      if (changes.id.currentValue) {
        this.initialLoad = false;
        this.getActionItems();
      }
      if (!changes.id.previousValue) {
        this.parentEntityId = changes.id.currentValue;
      }
    }

    if (changes && changes.formName && changes.formName.currentValue !== undefined) {
      if (!changes.formName.previousValue) {
        this.getFormConfigurations(this.formName);
      }
    }
  }

  getFormConfigurations(formName): void {
    if (formName) {
      this.service.getFormGroupConfiguration(formName).subscribe((result) => {
        if (result && result.results) {
          result.results.forEach(fields => {
            if (fields.meta && fields.meta['isAnotherTab']) {
              this.editFormKey = fields.meta['editFormKey'];
              this.submitingUrl = fields.meta['submitingUrl']
            }
          });
          this.getActionItems();
        }
      });
    }
  }

  getActionItems() {
    if (this.submitingUrl && this.id) {
      this.service.getBaseURL(this.submitingUrl + this.id + '&fields=id,assignees_names,action_summary,status__name,due_date&depth=2').subscribe(res => {
        if (res && res.results) {
          this.actionItemsArr = res.results;
          this.initialLoad = true;
          this.cdr.detectChanges();
        }
      });
    }
  }

  editActionItem(id, name) {
    if (this.editFormKey) {
      this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'activeURL': this.router.url, 'isActionItemPane': true, key: this.editFormKey, 'id': id, 'name': name });
    }
  }

  addActionItem() {
    this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'activeURL': this.router.url, 'paneType': DatatableConfig.FORMPANE, 'isActionItemPane': true, 'data': { 'key': 'createMeetingActionItems' } });
  }

  onKeyUp(searchTextValue: string) {
    this.subject.next(searchTextValue);
  }

  getFilterCount(filterData) {
    const length = filterData[0] !== -1 ? filterData.length : 0;
    return length;
  }
}