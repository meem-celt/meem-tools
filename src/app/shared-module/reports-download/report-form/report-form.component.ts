import { Component, OnInit, Output, EventEmitter, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from '../../custom-forms/base-input-field';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { FieldControlService } from '../../custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { TypeheadDropdownField } from '../../custom-forms/typehead-dropdown/typehead-dropdown-field';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-report-form',
  templateUrl: './report-form.component.html',
  styleUrls: ['./report-form.component.scss']
})
export class ReportFormComponent implements OnInit, OnChanges {
  @Output() public submitted = new EventEmitter<boolean>();
  @Output() public name = new EventEmitter<string>();
  @Input() parameters;
  @Input() id;

  reportTypeForm: FormGroup = this.fieldCS.toFormGroup([]);
  dropdownField: BaseInputField<any>[];

  reportFilterForm: FormGroup = this.fieldCS.toFormGroup([]);
  reportFields: any[];

  reportGenerationURL: string;
  reportGenerationView: string;

  page: string = 'globalReportPane';

  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService) { }

  ngOnInit() {
    this.baseForm();
    this.formChangeListener();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.id && changes.id.currentValue) {
      this.showInformation(changes.id.currentValue);
    }
    if (changes.parameters && changes.parameters.currentValue) {
      this.id = changes.parameters.currentValue['id'];
      this.page = changes.parameters.currentValue['page'];
      this.getBaseForm();
    }
  }

  getBaseForm() {
    const url = 'cosmetix/pageReport/?pages__name='.concat(this.page, '&fields=id,name&ordering=reportName&');
    this.dropdownField = [
      new TypeheadDropdownField({
        key: 'reportType',
        showLabel: true,
        label: 'REPORT TYPE',
        url: url,
        placeHolder: 'Select Report'
      })
    ];
    this.formChangeListener();
    this.reportTypeForm = this.fieldCS.toFormGroup(this.dropdownField);
  }

  formChangeListener() {
    this.reportTypeForm.controls['reportType'].valueChanges.subscribe((value) => {
      this.reportFilterForm = this.fieldCS.toFormGroup([]);
      this.reportFields = [];
      if (value) {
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
        url: 'cosmetix/pageReport/?pages__name='.concat(this.page, '&fields=id,name&ordering=reportName&'),
        placeHolder: 'Select Report'
      })
    ];
    this.reportTypeForm = this.fieldCS.toFormGroup(this.dropdownField);
  }

  swtichReport(name, values = null) {
    this.api.getFormGroupConfiguration(name).subscribe(result => {
      result.results.forEach(fieldConfig => {
        this.reportGenerationURL = fieldConfig.url;
        this.reportGenerationView = fieldConfig.view_name;
        if (values !== null) {
          let formFields = this.fieldCS.populateValuesToFormFields(fieldConfig.fields, values);
          formFields = this.fieldCS.setDisabledState(formFields, true);
          this.reportFields = this.fieldCS.toFormFieldObjects(formFields);
        } else {
          this.reportFields = this.fieldCS.toFormFieldObjects(fieldConfig.fields);
        }
        this.reportFilterForm = this.fieldCS.toExistingGroup(this.reportFilterForm, this.reportFields);
      });
    });
  }

  showInformation(id) {
    this.api.getReportsJob(id.toString().concat('/getReportParameters')).subscribe(result => {
      this.dropdownField = [
        new TypeheadDropdownField({
          key: 'reportType',
          showLabel: true,
          label: 'REPORT TYPE',
          url: 'cosmetix/pageReport/?pages__name='.concat(this.page, '&fields=id,name&ordering=reportName&'),
          placeHolder: 'Select Report',
          value: result['report_name'],
          disabled: true
        })
      ];
      this.reportTypeForm = this.fieldCS.toFormGroup(this.dropdownField);
      this.formChangeListener();
      this.swtichReport(result['report_name']['name'], result['parameters']);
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
          params['date_range'] = { 'start_date': data[0], 'end_date': data[1] };
        } else {
          reportParams['startDate'] = data[0];
          reportParams['endDate'] = data[0];
          params['date_range'] = { 'start_date': data[0], 'end_date': data[0] };
        }
      }
      if (formData && formData['monthRange']) {
        const data = formData['monthRange'].split(',');
        if (data.length == 2) {
          reportParams['startDate'] = data[0];
          reportParams['endDate'] = data[1];
          params['date_range'] = { 'start_date': data[0], 'end_date': data[1] };
        } else {
          reportParams['startDate'] = data[0];
          reportParams['endDate'] = data[0];
          params['date_range'] = { 'start_date': data[0], 'end_date': data[0] };
        }
      }
      if (formData && formData['startDate']) {
        reportParams['startDate'] = formData['startDate'];
        params['date_range'] = { 'start_date': formData['startDate'] };
      }
      if (formData && formData['startMonth']) {
        const val = formData['startMonth'];
        reportParams['startDate'] = val;
        params['date_range'] = { 'start_date': val };
      }
      if (formData && formData['endDate']) {
        reportParams['endDate'] = formData['endDate'];
        params['date_range'] = { 'end_date': formData['endDate'] };
      }
      if (formData && formData['endMonth']) {
        const val = formData['endMonth'];
        reportParams['endDate'] = val;
        params['date_range'] = { 'end_date': val };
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

      if (formData && formData['sharedUser']) {
        const share_with = formData['sharedUser'].map(el => el.id);
        reportParams['share_with'] = share_with;
      }

      if (this.reportTypeForm.controls['reportType']) {
        const reportType = this.reportTypeForm.controls['reportType'].value;
        reportParams['name'] = reportType['name'];
        params['name'] = reportType['name'];
      }

      if (this.page === 'leadDetail') {
        reportParams['lead'] = this.id;
      }

      if (this.page === 'campaignDetail') {
        reportParams['campaign'] = this.id;
        reportParams['campaignId'] = this.id;
        reportParams['campid'] = this.id;
        reportParams['camp_id'] = this.id;
      }


      params['parameters'] = reportParams;
      params['url'] = this.reportGenerationURL;
      params['view'] = this.reportGenerationView;
      this.api.postReportDownload({ 'report_parameters': params }).subscribe(() => {
        // this.reportTypeForm.reset();
        this.reportFilterForm.reset();
        this.reportFields = [];
        this.baseForm();
        this.formChangeListener();
        this.submitted.emit(true);
        const spinner = '<div class="spinner-border text-primary" role="status"><span class="sr-only">Loading...</span></div>';
        this.dataShare.setSnackbarShow({
          msg: '',
          html: spinner + '<span class="ml-2 d-color sbh-14">The report is being generated &nbsp;&nbsp;</span><span class="t-14 l-color">' + params['name'] + '</span>',
          action: [{
            text: 'close'
          }],
          timeout: 2500
        });
      });
    }
  }

}
