import { Component, Input, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input-field';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-contextual-reports',
  templateUrl: './contextual-reports.component.html',
  styleUrls: ['./contextual-reports.component.scss']
})
export class ContextualReportsComponent implements OnChanges {
  @Output() public name = new EventEmitter<string>();
  @Output() public close = new EventEmitter<boolean>();
  @Input() parameters;

  id: number;
  page: string;
  data: any;
  contextName: string;

  tab = 1;
  reportIDPreShow: number;

  reportTypeForm: FormGroup = this.fieldCS.toFormGroup([]);
  dropdownField: BaseInputField<any>[];

  reportFilterForm: FormGroup = this.fieldCS.toFormGroup([]);;
  reportFields: any[];

  reportGenerationURL: string;
  reportGenerationView: string;

  searchHistoryText = '';

  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService) {
  }


  ngOnChanges(changes: SimpleChanges) {
    if (changes.parameters && changes.parameters.currentValue) {
      this.id = changes.parameters.currentValue['id'];
      this.page = changes.parameters.currentValue['page'];
      this.getData();
    }
  }

  getData() {
    if (this.page == 'leadDetail') {
      this.contextName = 'Lead';
      this.dataShare.getStickyHeaderTitle().subscribe(result => {
        let name;
        if (result['title']) {
          name = result['title'];
        }
        if (result['data'] && result['data'].name) {
          name = result['data'].name;
        }
        this.data = { 'id': this.id, 'name': name };
        this.name.emit(name);
      });
    }

    if (this.page == 'campaignDetail') {
      this.contextName = 'campaign';
      this.dataShare.getStickyHeaderTitle().subscribe(result => {
        const name = result['tooltipText'] ? result['tooltipText'] : result['data']['name'];
        this.data = { 'id': this.id, 'name': name };
        this.name.emit(name);
      });
    }
  }

  showInformation(id) {
    this.tab = 1;
    this.reportIDPreShow = id;
  }

  closePane(event) {
    this.close.emit(event);
  }

  submitReport(ev) {
    if (ev) {
      this.tab = 2;
    }
  }

  markReportsRead() {
    const params = { 'content_type__model': 'reportjob' };
    this.api.putNotification('notificationData/markAllRead/?'.concat(this.api.toQueryParams(params))).subscribe();
  }
}
