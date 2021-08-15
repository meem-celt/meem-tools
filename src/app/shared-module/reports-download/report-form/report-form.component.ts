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
  sumbitted = false;

  isValid = true;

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
    this.checkForValidation();
    if (this.reportFilterForm.valid) {
      this.sumbitted = true;
      let params = {};
      const formData = this.fieldCS.toValues(this.reportFields, this.reportFilterForm.value);
      let reportParams = formData;

      if (formData && formData['startDate']) {
        params['date_range'] = { 'start_date': formData['startDate'] };
      }
      if (formData && formData['startMonth']) {
        const val = formData['startMonth'];
        params['date_range'] = { 'start_date': val };
      }
      if (formData && formData['endDate']) {
        params['date_range'] = { 'end_date': formData['endDate'] };
      }
      if (formData && formData['endMonth']) {
        const val = formData['endMonth'];
        params['date_range'] = { 'end_date': val };
      }
      if (formData && formData['name']) {
        params['alias'] = formData['name'];
      }

      if (this.reportTypeForm.controls['reportType']) {
        const reportType = this.reportTypeForm.controls['reportType'].value;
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
        this.sumbitted = false;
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
      }, error => {
        this.sumbitted = false;
      });
    }
  }

  get isGenerateButtonDisabled() {
    if (this.sumbitted) {
      return true;
    }
    return !this.reportFilterForm.valid;
  }

  checkForValidation() {
    let fieldsWithError = [];
    this.reportFields.some(res => {
      if (res.required) {
        if (Array.isArray(this.reportFilterForm.getRawValue()[res.key])) {
          if (this.reportFilterForm.getRawValue()[res.key].length <= 0) {
            this.isValid = false;
            this.reportFilterForm.controls[res.key].setErrors({ 'customError': 'This is a mandatory field' });
            fieldsWithError.push(res);
          }
        } else {
          if (this.reportFilterForm.getRawValue()[res.key]) {
            if (this.reportFilterForm.controls[res.key].errors && Object.keys(this.reportFilterForm.controls[res.key].errors).length > 0) {
              this.isValid = false;
              this.reportFilterForm.controls[res.key].setErrors({ 'customError': 'This is a mandatory field' });
              fieldsWithError.push(res);
            }
          } else {
            this.isValid = false;
            this.reportFilterForm.controls[res.key].setErrors({ 'customError': 'This is a mandatory field' });
            fieldsWithError.push(res);
          }
        }
      } else {
        if (this.reportFilterForm.controls[res.key].errors && Object.keys(this.reportFilterForm.controls[res.key].errors).length > 0) {
          this.isValid = false;
          this.reportFilterForm.controls[res.key].setErrors({ 'customError': 'This is a mandatory field' });
          fieldsWithError.push(res);
        }
      }
    });
    this.scroll(fieldsWithError);
  }

   // Scroll to the First Field with Error
   scroll(fieldsWithError) {
    const firstFieldWithError = [...fieldsWithError].shift();
    const el = document.getElementById(firstFieldWithError.key);
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

}
