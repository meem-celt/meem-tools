import { Component, OnInit, HostListener, EventEmitter, Output } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { FieldControlService } from '../../custom-forms/_service/field-control.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from '../../custom-forms/base-input-field';
import { TypeheadDropdownField } from '../../custom-forms/typehead-dropdown/typehead-dropdown-field';

@Component({
  selector: 'app-global-reports',
  templateUrl: './global-reports.component.html',
  styleUrls: ['./global-reports.component.scss']
})
export class GlobalReportsComponent implements OnInit {
  @Output() public close = new EventEmitter<boolean>();
  reportTypeForm: FormGroup = this.fieldCS.toFormGroup([]);
  dropdownField: BaseInputField<any>[];

  reportFilterForm: FormGroup = this.fieldCS.toFormGroup([]);;
  reportFields: any[];

  tab = 1;

  reportGenerationURL: string;
  reportGenerationView: string;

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
        url: 'cosmetix/pageReport/?pages__name=globalReportPane&fields=id,name&',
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

  markReportsRead() {
    const params = { 'content_type__model' : 'reportjob'};
    this.api.putNotification('notificationData/markAllRead/?'.concat(this.api.toQueryParams(params))).subscribe();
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
        this.close.emit(true);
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
