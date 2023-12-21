import { Component, Output, EventEmitter, Input, ChangeDetectorRef } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-report-form',
  templateUrl: './report-form.component.html',
  styleUrls: ['./report-form.component.scss']
})
export class ReportFormComponent {
  @Output() submitted = new EventEmitter<boolean>();
  @Output() name = new EventEmitter<string>();
  @Input() page: string;
  @Input() id: string;
  @Input() formName: string;
  reportGenerationURL: string;
  reportGenerationView: string;
  formMeta = null;
  sumbitted = false;
  submit = 0;

  constructor(private api: ApiService,
    private utilService: UtilsService,
    private mixpanelService: MixpanelService,
    private cdr: ChangeDetectorRef) { }

  formConfig(fieldConfig: any) {
    this.formMeta = fieldConfig['meta'] ?? null;
    this.reportGenerationURL = fieldConfig.url;
    this.reportGenerationView = fieldConfig.view_name;
  }

  onSubmit(formData: any) {
    this.sumbitted = true;
    let params = {};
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
    if (formData && formData['reportType']) {
      params['name'] = formData['reportType']['name'];
      delete formData['reportType'];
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
        params['report_template'] = params['name'];
      }

      this.api.postReportDownload({ 'report_parameters': params }).subscribe({ next: () => {
        this.sumbitted = false;
        this.submitted.emit(true);
        this.utilService.setToast('', { html: '<div class="spinner-border text-primary" role="status"><span class="sr-only"></span></div><span class="ms-2 d-color sbh-14">The report is being generated &nbsp;&nbsp;</span><span class="t-14 l-color">' + params['name'] + '</span>' });
        this.cdr.detectChanges();
      }, error: error => {
        this.sumbitted = false;
      }});
      this.mixPanelReportGeneratedEvent(params);
    }
  }

  handleMetricsReportSubmission(params) {
    let report_parameters = this.formMeta['report_parameters'];
    report_parameters['date_range'] = params['date_range'];
    this.api.postMetricsDownload(this.formMeta['url'], {report_parameters}).subscribe({
      next: (result: any) => {
        this.downloadFile(result, params['name']);
        this.sumbitted = false;
        this.submitted.emit(true); 
        this.utilService.setToast('', { html: '<div class="spinner-border text-primary" role="status"><span class="sr-only"></span></div><span class="ms-2 d-color sbh-14">The report is being generated &nbsp;&nbsp;</span><span class="t-14 l-color">' + params['name'] + '</span>' });
        this.cdr.detectChanges();
      },
      error: () => {
        this.sumbitted = false;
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
  }

  // Function for Mixpanel Tracking
  mixPanelReportGeneratedEvent(params: any) {
    this.mixpanelService.reportGenerated(params.parameters['fileType'], params['alias'], params['name']);
  }
}
