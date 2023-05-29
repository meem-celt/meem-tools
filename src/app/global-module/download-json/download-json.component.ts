import { Component, TemplateRef, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormControl, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { BsModalService } from 'ngx-bootstrap/modal';
import { format } from 'date-fns/esm';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-download-json',
  templateUrl: './download-json.component.html',
  styleUrls: ['./download-json.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DownloadJSONComponent implements OnInit {
  @ViewChild('confirmDialog') confirmDialog: TemplateRef<any>;
  title: string;
  downloadForm: UntypedFormGroup;
  dialogSubcription: Subscription;
  dataSubcription: Subscription;
  showDropDown = false;
  url: string;
  data: any;
  fileTypeOptions = [
    { label: '.csv', value: 'csv' },
    { label: '.xlsx', value: 'xlsx' }
  ];

  constructor(private modalService: BsModalService,
    private dataShare: DataShareService,
    private utilService: UtilsService,
    private mixpanelService: MixpanelService,
    private apiService: ApiService) { }

  ngOnInit(): void {
    this.dialogSubcription = this.dataShare.getDownloadPopupState().subscribe(data => {
      if (data) {
        if (data == 'close') {
          if (document.getElementsByClassName('modal-popup')?.length) {
            this.closeAndDestroy();
          }
        } else {
          this.title = data['title'];
          this.url = data['url'];
          this.data = data['data'];

          if (data?.['noFormat']) {
            let currentDate = format(new Date(), 'ddMMMyy');
            let currentTime = format(new Date(), 'HH:mm:ss');
            this.download({ file_name: `${this.title}_${currentDate}_${currentTime}`, format: 'csv' }, true);
          } else {
            this.modalService.show(this.confirmDialog, { id: 101, class: 'modal-popup modal-dialog-centered modal-md', backdrop: 'static', keyboard: false });
            document.getElementsByClassName('modal-popup')[0].parentElement.style.zIndex = '1055';
            if (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling.className.includes('modal-backdrop')) {
              (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling as HTMLElement).style.zIndex = '1054';
            } else {
              (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling.previousElementSibling as HTMLElement).style.zIndex = '1054';
            }
            this.createForm();
          }
        }
      }
    });
  }

  handleClick(value: string) {
    this.downloadForm.controls.format.setValue(value);
    this.showDropDown = false;
  }

  createForm() {
    let currentDate = format(new Date(), 'ddMMMyy');
    let currentTime = format(new Date(), 'HH:mm:ss');

    this.downloadForm = new UntypedFormGroup({
      file_name: new UntypedFormControl(`${this.title}_${currentDate}_${currentTime}`, [Validators.required]),
      format: new UntypedFormControl('csv', [Validators.required])
    });
  }

  downloadFile(data: any, fileName: string) {
    let newBlob = new Blob([data]);
    // For other browsers: 
    // Create a link pointing to the ObjectURL containing the blob.
    const downloadData = window.URL.createObjectURL(newBlob);
    let link = document.createElement('a');
    link.href = downloadData;
    link.download = fileName;
    // this is necessary as link.click() does not work on the latest firefox
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

    setTimeout(() => {
      // For Firefox it is necessary to delay revoking the ObjectURL
      window.URL.revokeObjectURL(data);
      link.remove();
    }, 100);
    this.utilService.clearToast();
    this.utilService.setToast('File downloaded successfully');
  }

  download(value: any, noFormat = false) {
    if (noFormat || this.downloadForm?.valid) {
      let url = this.url;
      if (!noFormat) {
        if (this.data) {
          Object.assign(url == 'core/report/' ? this.data : this.data.report_parameters, { download_format: value.format });
        } else {
          url = url.replace('{format}', value.format);
        }
        this.closeAndDestroy();
      }
      this.dataShare.showDownloadPopup(null);
      this.utilService.setToast('', { html: '<div class="spinner-border text-primary" role="status"><span class="sr-only"></span></div><span class="ms-2 d-color sbh-14">The report is being generated &nbsp;&nbsp; </span><span class="t-14 l-color">' + this.title + '</span>' });
      this.dataSubcription = this.apiService.datatableDownload(url, this.data).subscribe({ next: result => {
        this.downloadFile(result, `${value.file_name}.${value.format}`);
        this.mixPanelDataTableDownloadEvent(true);
        this.dataSubcription.unsubscribe();
      }, error: error => {
        this.utilService.clearToast();
        this.utilService.setToast('File download failed');
      }});
    }
  }

  closeAndDestroy() {
    if ((document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling as HTMLElement).className.includes('modal-backdrop')) {
      (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling as HTMLElement).style.removeProperty('z-index');
    } else {
      (document.getElementsByClassName('modal-popup')[0].parentElement.previousElementSibling.previousElementSibling as HTMLElement).style.removeProperty('z-index');
    }
    this.modalService.hide(101);
  }

  // Function for Mixpanel Tracking
  mixPanelDataTableDownloadEvent(success: boolean) {
    this.mixpanelService.dataTableActions('Download', success);
  }
}
