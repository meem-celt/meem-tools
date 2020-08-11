import { Component, Input, OnChanges, SimpleChanges, Output, EventEmitter, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { TypeheadDropdownField } from '../../custom-forms/typehead-dropdown/typehead-dropdown-field';
import { FormGroup } from '@angular/forms';
import { BaseInputField } from '../../custom-forms/base-input-field';
import { FieldControlService } from '../../custom-forms/_service/field-control.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-contextual-reports',
  templateUrl: './contextual-reports.component.html',
  styleUrls: ['./contextual-reports.component.scss']
})
export class ContextualReportsComponent implements OnChanges, OnInit {
  @Output() public name = new EventEmitter<string>();
  @Output() public close = new EventEmitter<boolean>();
  @Input() parameters;

  id: number;
  page: string;
  data: any;
  contextName: string;

  tab = 1;

  reportTypeForm: FormGroup = this.fieldCS.toFormGroup([]);
  dropdownField: BaseInputField<any>[];

  reportFilterForm: FormGroup = this.fieldCS.toFormGroup([]);;
  reportFields: any[];

  reportGenerationURL: string;
  reportGenerationView: string;

  searchHistoryText = '';

  constructor(private api: ApiService,
    private fieldCS: FieldControlService,
    private snackbarService: SnackbarService,
    private dataShare: DataShareService) {
  }

  ngOnInit() {
    this.reportTypeForm.controls['reportType'].valueChanges.subscribe((value) => {
      if (value) {
        this.reportFilterForm = this.fieldCS.toFormGroup([]);
        this.swtichReport(value.name);
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.parameters && changes.parameters.currentValue) {
      this.id = changes.parameters.currentValue['id'];
      this.page = changes.parameters.currentValue['page'];
      this.getData();
      this.getBaseForm();
    }
  }

  getData() {
    if (this.page == 'leadDetail') {
      this.contextName = 'Lead';
      this.dataShare.getStickyHeaderTitle().subscribe(result=> {
        const name = result['tooltipText']; // result['tooltipText']
        this.data = {'id': this.id, 'name': name };
        this.name.emit(name);
      });
    }

    if (this.page == 'campaignDetail') {
      this.contextName = 'campaign';
      this.dataShare.getStickyHeaderTitle().subscribe(result=> {
        const name = result; // result['tooltipText']
        this.data = {'id': this.id, 'name': name };
        this.name.emit(name);
      });
    }
  }

  getBaseForm() {
    const url = 'cosmetix/pageReport/?pages__name='.concat(this.page, '&fields=id,name&');
    this.dropdownField = [
      new TypeheadDropdownField({
        key: 'reportType',
        showLabel: true,
        label: 'REPORT TYPE',
        url: url,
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

  onSubmit() {
    if (this.reportFilterForm.valid) {
      let params = {};
      let reportParams = {};

      const formData = this.reportFilterForm.value;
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

      if (this.page === 'leadDetail') {
        reportParams['lead'] = this.id;
      }

      if (this.page === 'campaignDetail') {
        reportParams['campaignId'] = this.id;
      }

      params['parameters'] = reportParams;
      params['url'] = this.reportGenerationURL;
      params['view'] = this.reportGenerationView;

      this.api.postReportDownload({'report_parameters' : params}).subscribe(() => {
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
