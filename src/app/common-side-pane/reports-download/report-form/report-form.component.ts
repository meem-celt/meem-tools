import { Component, OnInit, Output, EventEmitter, Input, OnChanges, SimpleChanges, ElementRef, ChangeDetectorRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { BaseInputField } from 'src/app/shared-module/custom-forms/base-input.field';
import { FieldControlService } from 'src/app/shared-module/custom-forms/_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';
import { TypeheadDropdownField } from 'src/app/shared-module/custom-forms/typehead-dropdown/typehead-dropdown.field';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { format } from 'date-fns/esm';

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
  disabled = false;
  reportTypeForm: UntypedFormGroup;
  dropdownField: BaseInputField<any>[];
  reportFilterForm: UntypedFormGroup;
  reportFields: any[];
  reportGenerationURL: string;
  reportGenerationView: string;
  formMeta = null;
  page: string = 'globalReportPane';
  sumbitted = false;
  clicked = false;

  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private utilService: UtilsService,
    private mixpanelService: MixpanelService,
    private el: ElementRef,
    private cdr: ChangeDetectorRef) { }

  ngOnInit() {
    this.reportTypeForm = this.fieldCS.toFormGroup([]); 
    this.reportFilterForm = this.fieldCS.toFormGroup([]);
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
    this.reportTypeForm?.controls?.['reportType'].valueChanges.subscribe((value) => {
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
        this.formMeta = fieldConfig['meta'] ? fieldConfig.meta : null;
        this.reportGenerationURL = fieldConfig.url;
        this.reportGenerationView = fieldConfig.view_name;
        values = this.setParentValue(fieldConfig.fields,name,values);
        if (values !== null) {
          let formFields = this.fieldCS.populateValuesToFormFields(fieldConfig.fields, values);
          if (this.disabled) {
            formFields = this.fieldCS.setDisabledState(formFields, true);
            this.disabled = false;
          }
          this.reportFields = this.fieldCS.toFormFieldObjects(formFields);
        } else {
          this.reportFields = this.fieldCS.toFormFieldObjects(fieldConfig.fields);
        }
        this.reportFilterForm = this.fieldCS.toExistingGroup(this.reportFilterForm, this.reportFields);
      });
      this.cdr.detectChanges();
    });
  }

  setParentValue(fields, parentVal, values) {
    values = values ? values : {};
    fields.forEach(field => {
      if (field?.metaData?.setParentValue) {
        if (field?.metaData?.format) {
          let formatValue = '';
          field.metaData.format.forEach(struct => {
            switch (struct) {
              case 'value': formatValue += parentVal+'_';
                break;
              case 'timeStamp': formatValue += format(new Date(), 'ddMMMyy HH:mm:ss');
                break;
            }
          });
          values[field.key] = formatValue;
        } else {
          values[field.key] = parentVal;
        }
      }
    });
    return values;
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
      this.disabled = true;
      this.swtichReport(result['report_name']['name'], result['parameters']);
      this.cdr.detectChanges();
    });
  }

  scrollTo(el: Element): void {
    if (el) {
      el.scrollIntoView({behavior: "smooth", block:"end"});
    }
  }

  onSubmit() {
    this.reportFilterForm.markAllAsTouched();
    let hiddenObjects = [];
    this.reportFields.map(ele => ele?.metaData.hidden == true || ele?.metaData.isHidden == true ? hiddenObjects.push(ele.key) : true);
    let filteredObjects = Object.keys(this.reportFilterForm.controls).filter(control_name => this.reportFilterForm.controls[control_name]['status'] == 'INVALID');
    filteredObjects = filteredObjects.filter(val => !hiddenObjects.includes(val));
    if (filteredObjects.length > 0) {
      const firstElementWithError = this.el.nativeElement.querySelector('#' + filteredObjects[0] + "_field");
      this.scrollTo(firstElementWithError);
      this.clicked = false;
      return;
    }
    if (this.reportFilterForm.valid) {
      this.sumbitted = true;
      let params = {};
      const formData = this.fieldCS.toValues(this.reportFields, this.reportFilterForm.value);
      let reportParams = formData;

      if (formData && formData['startDate'] && !formData['endDate']) {
        params['date_range'] = { 'start_date': formData['startDate'] };
      }
      if (formData && formData['startMonth']) {
        const val = formData['startMonth'];
        params['date_range'] = { 'start_date': val };
      }
      if (formData && formData['endDate'] && !formData['startDate']) {
        params['date_range'] = { 'end_date': formData['endDate'] };
      }
      if (formData && formData['endDate'] && formData['startDate']) {
        params['date_range'] = { 'start_date': formData['startDate'], 'end_date': formData['endDate'] };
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

      if (this.formMeta && this.formMeta['is_metrics_report']) {
        this.handleMetricsReportSubmission(params);
      } else {
        params['parameters'] = reportParams;

        if (this.reportGenerationURL) {
          params['url'] = this.reportGenerationURL;
          params['view'] = this.reportGenerationView;
        } else {
          params['report_type'] = 'Athena';
          params['report_template'] = formData['reportType'];
        }
  
        this.api.postReportDownload({ 'report_parameters': params }).subscribe({ next: () => {
          this.sumbitted = false;
          // this.reportTypeForm.reset();
          this.reportFilterForm.reset();
          this.reportFields = [];
          this.baseForm();
          this.formChangeListener();
          this.submitted.emit(true);
          this.utilService.setToast('', { html: '<div class="spinner-border text-primary" role="status"><span class="sr-only"></span></div><span class="ms-2 d-color sbh-14">The report is being generated &nbsp;&nbsp;</span><span class="t-14 l-color">' + params['name'] + '</span>' });
          this.cdr.detectChanges();
        }, error: error => {
          this.sumbitted = false;
          this.clicked = false;
          this.cdr.detectChanges();
        }});
        this.mixPanelReportGeneratedEvent(params);
      }
    } else {
      this.clicked = false;
    }
  }

  handleMetricsReportSubmission(params) {
    let report_parameters = this.formMeta['report_parameters'];
    report_parameters['date_range'] = params['date_range'];
    this.api.postMetricsDownload(this.formMeta['url'], {report_parameters}).subscribe({
      next: (result: any) => {
        this.downloadFile(result, params['name']);
        this.sumbitted = false;
        this.reportFilterForm.reset();
        this.reportFields = [];
        this.baseForm();
        this.formChangeListener();
        this.submitted.emit(true); 
        this.utilService.setToast('', { html: '<div class="spinner-border text-primary" role="status"><span class="sr-only"></span></div><span class="ms-2 d-color sbh-14">The report is being generated &nbsp;&nbsp;</span><span class="t-14 l-color">' + params['name'] + '</span>' });
        this.cdr.detectChanges();
      },
      error: () => {
        this.sumbitted = false;
        this.clicked = false;
        this.cdr.detectChanges();
      }
    });
  }

  downloadFile(data: any, name) {
    var newBlob = new Blob([data]);
    const navigator = (window.navigator as any);
    if (navigator && navigator.msSaveOrOpenBlob) {
      navigator.msSaveOrOpenBlob(newBlob);
      return;
    }

    // For other browsers: 
    // Create a link pointing to the ObjectURL containing the blob.
    const downloadData = window.URL.createObjectURL(newBlob);

    var link = document.createElement('a');
    link.href = downloadData;
    link.download = `${name}.csv`;
    // this is necessary as link.click() does not work on the latest firefox
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

    setTimeout(function () {
      // For Firefox it is necessary to delay revoking the ObjectURL
      window.URL.revokeObjectURL(data);
      link.remove();
    }, 100);
    this.baseForm();
  }

  get isGenerateButtonDisabled() {
    if (this.sumbitted) {
      return true;
    }
    return !this.reportFilterForm.valid;
  }

  // Function for Mixpanel Tracking
  mixPanelReportGeneratedEvent(params: any) {
    this.mixpanelService.reportGenerated(params.parameters['fileType'], params['alias'], params['name']);
  }
}
