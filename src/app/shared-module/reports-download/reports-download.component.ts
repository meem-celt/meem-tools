import { Component, OnInit, Output, EventEmitter } from '@angular/core';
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

  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private snackbarService: SnackbarService) {
      this.baseForm();
    }

  ngOnInit() {
    this.reportTypeForm.controls['reportType'].valueChanges.subscribe((value) => {
      this.reportFilterForm = this.fieldCS.toFormGroup([]);
      this.swtichReport(value.name);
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

  getHistory() {
    this.reportHistory = [
      {
        "reportType" : "Sales Revenue Report",
        "dateRange" : "01 NOV'19 - 02 NOV'19",
        "alias": "Sachin Test Report"
      },
      {
        "reportType" : "Sales Revenue Report",
        "dateRange" : "01 NOV'19 - 02 NOV'19",
        "alias": "Sachin Test Report"
      },
      {
        "reportType" : "Sales Revenue Report",
        "dateRange" : "01 NOV'19 - 02 NOV'19",
        "alias": "Sachin Test Report"
      }
    ]
  }

  close() {
    this.closePane.emit(false);
  }

  openPane() {
    this.snackbarService.add({
      msg: 'Report is Generating',
      html: '<span class="icon2-download"></span><span class="d-color t-12">Report is Generating</span>',
      action: {
        text: 'close',
        onClick: () => this.openPane()
      },
      timeout: 5000
    });
    this.closePane.emit(true);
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
        } else {
          reportParams['startDate'] = data[0];
          reportParams['endDate'] = data[0];
        }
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
        reportParams['name'] = formData['name'];
        params['name'] = formData['name'];
      }

      
      params['parameters'] = reportParams;
      params['url'] = this.reportGenerationURL;
      params['view'] = this.reportGenerationView;
      this.api.postReportDownload({'report_parameters' : params}).subscribe(() => {
        this.close();
        const spinner = '<div class="spinner-border text-primary" role="status"><span class="sr-only">Loading...</span></div>';
        this.snackbarService.add({
          msg: 'Report is Generating',
          html: spinner + '<span class="ml-2 d-color sbh-14">Generating Report</span><span class="t-14 l-color">' + params['name'] + '</span>',
          action: {
            text: 'close'
          },
          timeout: 5000
        });
      });
    }
  }

}
