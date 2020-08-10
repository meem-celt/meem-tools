import { Component, OnInit, Output, EventEmitter, HostListener } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from '../custom-forms/base-input-field';
import { FieldControlService } from '../custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { TypeheadDropdownField } from '../custom-forms/typehead-dropdown/typehead-dropdown-field';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';

@Component({
  selector: 'app-reports-download',
  templateUrl: './reports-download.component.html',
  styleUrls: ['./reports-download.component.scss']
})
export class ReportsDownloadComponent implements OnInit {
  @Output() public closePane = new EventEmitter<boolean>();
  reportTypeForm: FormGroup = this.fieldCS.toFormGroup([]);
  dropdownField: BaseInputField<any>[];

  reportFilterForm: FormGroup = this.fieldCS.toFormGroup([]);;
  reportFields: any[];
  reportHistory = [];

  tab = 1;

  reportGenerationURL: string;
  reportGenerationView: string;

  startHistory = 0;
  searchHistoryText = '';
  shareWithOpenID: number;
  apiCall = false;

  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private snackbarService: SnackbarService) {
      this.baseForm();
    }

  ngOnInit() {
    this.reportTypeForm.controls['reportType'].valueChanges.subscribe((value) => {
      if (value) {
        this.reportFilterForm = this.fieldCS.toFormGroup([]);
        this.swtichReport(value.name);
      }
    });
  }

  baseForm() {
    this.dropdownField = [
      new TypeheadDropdownField({
        key: 'reportType',
        showLabel: true,
        label: 'REPORT TYPE',
        url: 'cosmetix/pageReport/?fields=id,name&',
        placeHolder: 'Select Report'
      })
    ]; 
    this.reportTypeForm = this.fieldCS.toFormGroup(this.dropdownField);
  }

  swtichReport(name) {
    this.api.getFormGroupConfiguration(name).subscribe(result => {
      result.results.forEach(fieldConfig => {
        this.reportGenerationURL = fieldConfig.url;
        this.reportGenerationView = fieldConfig.view_name;
        this.reportFields = this.fieldCS.toFormFieldObjects(fieldConfig.fields);
        this.reportFilterForm = this.fieldCS.toExistingGroup(this.reportFilterForm, this.reportFields);
      });
    });
  }

  getHistory(params = {}) {
    params['limit'] = 15;
    params['fields'] = 'id,name,alias,start_date,end_date,time_updated,author,share_with';
    if (!this.apiCall) {
      this.apiCall = true;
      if (this.startHistory !== null) {
        this.api.getReportsJob('report_history', params).subscribe(result => {
          this.apiCall = false;
          if (result.length > 0) {
            this.reportHistory = this.reportHistory.concat(result);
            this.startHistory += 15;
          } else {
            this.startHistory = null;
          }
        });
      }
    }
  }

  close() {
    this.closePane.emit(false);
  }

  openPane() {
    this.closePane.emit(true);
  }

  markReportsRead() {
    const params = { 'content_type__model' : 'reportjob'};
    this.api.putNotification('notificationData/markAllRead/?'.concat(this.api.toQueryParams(params))).subscribe();
  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('report-history-scroll');
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight) === (obj.scrollHeight - obj.offsetHeight)) {
      this.getHistory({'start': this.startHistory });
    }
  }

  downloadReport(id) {
    const report = {
      'fields': 'id,name,report_file'
    };
    this.api.getReportsJob(id, report).subscribe(result => {
      let a = document.createElement("a");
      document.body.appendChild(a);
      a.href = result['report_file'];
      a.click();
      document.body.removeChild(a);
    });
  }

  onSubmit() {
    if (this.reportFilterForm.valid) {
      let params = {};
      let reportParams = {};
      const formData = this.reportFilterForm.value;
      if (formData && formData['dateRange']) {
        const data = formData['dateRange'].split(',');
        if (data.length == 2) {
          reportParams['startDate'] = data[0];
          reportParams['endDate'] = data[1];
          params['date_range'] =  {'start_date': data[0], 'end_date': data[1]};
        } else {
          reportParams['startDate'] = data[0];
          reportParams['endDate'] = data[0];
          params['date_range'] =  {'start_date': data[0], 'end_date': data[0]};
        }
      }
      if (formData && formData['startDate']) {
        reportParams['startDate'] = formData['startDate'];
        params['date_range'] =  { 'start_date': formData['startDate'] };
      }
      if (formData && formData['endDate']) {
        reportParams['endDate'] = formData['endDate'];
        params['date_range'] =  { 'end_date': formData['endDate'] };
      }
      if (formData && formData['advertiser']) {
        reportParams['advertiserId'] = formData['advertiser']['id'];
      }
      if (formData && formData['catgory']) {
        reportParams['catgoryId'] = formData['catgory']['id'];
      }
      if (formData && formData['salesPerson']) {
        reportParams['salesPersonId'] = formData['salesPerson']['id'];
      }
      if (formData && formData['salesRegion']) {
        reportParams['salesRegionId'] = formData['salesRegion']['id'];
      }
      if (formData && formData['sector']) {
        reportParams['sectorId'] = formData['sector']['id'];
      }
      if (formData && formData['fileType']) {
        reportParams['fileTypeId'] = formData['fileType']['id'];
      }
      if (formData && formData['name']) {
        reportParams['alias'] = formData['name'];
        params['alias'] = formData['name'];
      }
      if (formData && formData['sharedUser']) {
        const share_with = formData['sharedUser'].map(el => el.id);
        reportParams['share_with'] = share_with;
      }
      if (this.reportTypeForm.controls['reportType']) {
        const reportType = this.reportTypeForm.controls['reportType'].value;
        reportParams['name'] = reportType['name'];
        params['name'] = reportType['name'];
      }


      params['parameters'] = reportParams;
      params['url'] = this.reportGenerationURL;
      params['view'] = this.reportGenerationView;
      this.api.postReportDownload({'report_parameters' : params}).subscribe(() => {
        // this.reportTypeForm.reset();
        this.reportFilterForm.reset();
        this.close();
        const spinner = '<div class="spinner-border text-primary" role="status"><span class="sr-only">Loading...</span></div>';
        this.snackbarService.add({
          msg: 'Report is Generating',
          html: spinner + '<span class="ml-2 d-color sbh-14">Generating Report</span><span class="t-14 l-color">' + params['name'] + '</span>',
          action: [{
            text: 'close'
          }],
          timeout: 2500
        });
      });
    }
  }

}
