import { Component, TemplateRef, Input, OnChanges, SimpleChanges } from '@angular/core';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-download-json',
  templateUrl: './download-json.component.html',
  styleUrls: ['./download-json.component.scss']
})
export class DownloadJSONComponent implements OnChanges {
  @Input() tableId: number;
  @Input() downloadUrl: String;
  modalRef: BsModalRef;
  message: string;
  allowDownload = false;
  file_name: string;
  format: string = "csv";
  preference: boolean;

  constructor(private modalService: BsModalService,
    private service: ApiService) {}

  ngOnChanges(changes: SimpleChanges) {
    // if (changes.tableId.currentValue !== undefined && changes.downloadUrl.currentValue !== undefined) {
    //   this.allowDownload = true;
    // }
  }

  openModal(template: TemplateRef<any>) {
    this.modalRef = this.modalService.show(template, {class: 'modal-dialog-centered modal-md'});
  }

  cancel() {
    this.modalRef.hide();
  }

  
  downloadFile(data: any) {
    var newBlob = new Blob([data]);
    if (window.navigator && window.navigator.msSaveOrOpenBlob) {
    window.navigator.msSaveOrOpenBlob(newBlob);
    return;
    }

    // For other browsers: 
    // Create a link pointing to the ObjectURL containing the blob.
    const downloadData = window.URL.createObjectURL(newBlob);

    var link = document.createElement('a');
    link.href = downloadData;
    link.download = `${this.file_name}.${this.format}`;
    // this is necessary as link.click() does not work on the latest firefox
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

    setTimeout(function () {
      // For Firefox it is necessary to delay revoking the ObjectURL
      window.URL.revokeObjectURL(data);
      link.remove();
    }, 100);
  }

  download() {
    this.downloadUrl = this.downloadUrl.split('?')[0];
    this.service.getDataTableDownload(this.downloadUrl + 'datatableDownload/', this.tableId, this.preference, this.file_name, this.format).subscribe((result) => {
      this.downloadFile(result);
      this.modalRef.hide();
    }, error => {
      console.log(error);
    });
  }

}
