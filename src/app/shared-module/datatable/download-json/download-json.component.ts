import { Component, TemplateRef, Input, OnChanges, SimpleChanges, Renderer2, Output, EventEmitter } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { UntypedFormGroup, UntypedFormControl, Validators } from '@angular/forms';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { format } from 'date-fns/esm';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-download-json',
  templateUrl: './download-json.component.html',
  styleUrls: ['./download-json.component.scss']
})
export class DownloadJSONComponent implements OnChanges {
  @Output() public datatableDownloadEmit = new EventEmitter<{}>();
  @Input() tableId: number;
  @Input() params: any;
  @Input() isMetrics: boolean = false;
  @Input() useExternalDataForDownload: boolean = false;
  @Input() customColumns: any;
  @Input() downloadUrl: String;
  @Input() title: string;
  @Input() filters;
  @Input() urlId;
  @Input() currentTab;
  @Input() externalData: any[];
  @Input() externalParams: any;
  @Input() customPageHeader: string = '';
  @Input() meta: any;
  modalRef: BsModalRef;
  message: string;
  showDropDown: boolean = false;
  allowDownload = false;
  isOpen = false;
  datatableURLFilters = '';
  pageHeader: String;

  downloadForm: UntypedFormGroup;

  fileTypeOptions = [
    { label: '.csv', value: 'csv' },
    { label: '.xlsx', value: 'xlsx' }
  ]

  constructor(private modalService: BsModalService,
    private renderer: Renderer2,
    private dataShare: DataShareService,
    private utilService: UtilsService,
    private service: ApiService,
    private mixpanelService: MixpanelService) {
    this.downloadForm = new UntypedFormGroup({
      file_name: new UntypedFormControl('', [Validators.required]),
      format: new UntypedFormControl('csv', [Validators.required]),
      preference: new UntypedFormControl('true', [Validators.required])
    });
    this.dataShare.getStickyHeaderTitle().subscribe(result => {
      if (result['title']) {
        this.pageHeader = result['title'];
      }
      if (result['data'] && result['data'].name) {
        this.pageHeader = result['data'].name;
      }
    });
    this.modalService.onShow.subscribe(() => {
      this.renderer.removeClass(document.body, 'overflow-y-scroll');
      this.renderer.setStyle(document.body, 'width', 'calc(100% - 6px)')
      this.isOpen = true;
    });
    this.modalService.onHide.subscribe(() => {
      this.renderer.addClass(document.body, 'overflow-y-scroll');
      this.renderer.setStyle(document.body, 'width', '100%')
      this.isOpen = false;
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.tableId && changes.tableId.currentValue !== undefined) {
      this.tableId = changes.tableId.currentValue;
    }
    if (changes.downloadUrl && changes.downloadUrl.currentValue !== undefined) {
      this.downloadUrl = changes.downloadUrl.currentValue;
    }
    if (changes.filters && changes.filters.currentValue !== undefined) {
      this.filters = changes.filters.currentValue;
    }
    this.allowDownload = true;
  }

  handleClick(value) {
    this.downloadForm.controls.format.setValue(value);
    this.showDropDown = false;
  }


  openModal(template: TemplateRef<any>) {
    this.modalRef = this.modalService.show(template, { class: 'modal-dialog-centered modal-md', animated: false });
    let currentDate = format(new Date(), 'ddMMMyy');
    let currentTime = format(new Date(), 'HH:mm:ss');

    if (this.customPageHeader) {
      this.dataShare.getHistoryPaneDetails().subscribe(result => {
        this.downloadForm.controls.file_name.setValue(this.customPageHeader + '_' + result['name'] + '_' + currentDate + '_' + currentTime);
      })
    } else {
      this.downloadForm.controls.file_name.setValue(this.pageHeader + '_' + this.title + '_' + currentDate + '_' + currentTime);
    }
  }

  createForm() {
    this.downloadForm = new UntypedFormGroup({
      file_name: new UntypedFormControl('', [Validators.required]),
      format: new UntypedFormControl('csv', [Validators.required]),
      preference: new UntypedFormControl('true', [Validators.required])
    });
  }

  cancel() {
    this.modalRef.hide();
  }


  downloadFile(data: any) {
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
    const value = this.downloadForm.value
    link.download = `${value.file_name}.${value.format}`;
    // this is necessary as link.click() does not work on the latest firefox
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

    setTimeout(function () {
      // For Firefox it is necessary to delay revoking the ObjectURL
      window.URL.revokeObjectURL(data);
      link.remove();
    }, 100);
    this.createForm();
  }

  download() {
    if (this.downloadForm.valid) {
      if (this.meta && this.meta['isReportMetricAPI']) {
        this.datatableDownloadEmit.emit(this.downloadForm.value);
        this.cancel();
      } else if (!this.isMetrics) {
        if (this.useExternalDataForDownload) {
          let result = '';
          this.customColumns = this.customColumns.sort((a, b) => a.order - b.order);

          // Set column headers
          for (let col of this.customColumns) {
            result += col['header'] + ','
          }
          result += '\n';

          // Set data
          for (let item of this.externalData) {
            let row = '';
            for (let j = 0; j < this.customColumns.length; j++) {
              row += item[this.customColumns[j]['dataKey']] ? item[this.customColumns[j]['dataKey']] + ',' : ',';
            }
            result += row + '\n';
          }
          this.downloadFile(result);
        } else if (this.externalParams) {
          this.externalParams['report_parameters']['download'] = true;
          this.service.postBaseUrlCSV(this.downloadUrl, this.externalParams).subscribe({ next: result => {
            this.downloadFile(result);
          }, error: error => {
            this.createForm();
          }});
          this.cancel();
        } else {
          this.downloadUrl = this.meta?.urlForDownload ? this.meta.urlForDownload : this.downloadUrl;
          if (this.urlId) {
            // get param from url 
            let downloadUrlArr = this.downloadUrl.split('&');
            let paramString = this.downloadUrl.split('&').filter(el => el.includes(this.urlId));
            this.downloadUrl = downloadUrlArr.join('&');
            if (paramString && paramString[0]) {
              let param = paramString[0].split('=')[0];
              if (param?.includes('?')) {
                param = param.slice(param.indexOf('?') + 1, param.length);
              }
              this.filters[param] = this.urlId;
            }
          }
          if (this.downloadUrl.split('?')[1]) {
            this.datatableURLFilters = "&" + this.downloadUrl.split('?')[1];
          }
          this.downloadUrl = this.downloadUrl.split('?')[0];

          const value = this.downloadForm.value;
          this.showSnackBar(value.file_name);
          this.service.getDataTableDownload(this.downloadUrl + 'datatableDownload/', this.tableId,
            value.preference, value.file_name, value.format, this.service.toQueryParams(this.filters) + this.datatableURLFilters).subscribe({ next: result => {
            this.downloadFile(result);
            this.mixPanelDataTableDownloadEvent(true);
          }, error: error => {
            this.mixPanelDataTableDownloadEvent(false);
            this.createForm();
          }});
        }
        this.modalRef.hide();
      } else {
        this.downloadUrl = this.downloadUrl?.split('?')[0];
        const value = this.downloadForm.value;
        this.showSnackBar(value.file_name);
        let downloadParams = this.params;

        delete downloadParams['report_parameters']['format_currency'];
        delete downloadParams['report_parameters']['format_currency_configs'];

        downloadParams['report_parameters']['download'] = true;
        this.service.getProgrammaticDeliveryDataMetricsCSV(downloadParams).subscribe({ next: result => {
          this.downloadFile(result);
          this.mixPanelDataTableDownloadEvent(true);
        }, error: error => {
          this.mixPanelDataTableDownloadEvent(false);
          this.createForm();
        }});
        this.modalRef.hide();
      }
    }
  }

  showSnackBar(name) {
    this.utilService.setToast('', { html: '<div class="spinner-border text-primary" role="status"><span class="sr-only">Loading...</span></div><span class="ml-2 d-color sbh-14">The report is being generated &nbsp;&nbsp; </span><span class="t-14 l-color">' + name + '</span>' });
  }

  // Function for Mixpanel Tracking
  mixPanelDataTableDownloadEvent(success: boolean) {
    this.mixpanelService.dataTableActions('Download', success);
  }
}
