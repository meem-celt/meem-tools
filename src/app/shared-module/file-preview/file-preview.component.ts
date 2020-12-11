import { Component, ViewChild } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';

@Component({
  selector: 'app-file-preview',
  templateUrl: './file-preview.component.html',
  styleUrls: ['./file-preview.component.scss']
})
export class FilePreviewComponent {
  modalRef: BsModalRef;
  // List of Docs
  docs = [
    'https://www.learningcontainer.com/wp-content/uploads/2019/09/sample-pdf-file.pdf',
    'http://www.pdf995.com/samples/pdf.pdf'
  ]
  currentDoc = 0;

  @ViewChild('filePreviewModal', { static: true }) filePreviewModal;

  constructor(
    private modalService: BsModalService
  ) { }

  openModal() {
    this.modalRef = this.modalService.show(this.filePreviewModal, { class: 'modal-dialog-centered file-preview-modal' });
  }

  viewFullSize() {
    window.open(this.docs[this.currentDoc], "_blank");
  }

  closeModal() {
    this.modalRef.hide();
  }

  navigate(dir) {
    console.log(this.currentDoc, 'aaa', this.docs[this.currentDoc])
    switch(dir) {
      case 'l':
        if (this.currentDoc > 0) {
          this.currentDoc = this.currentDoc - 1;
        }
        break;
      case 'r':
        if (this.currentDoc < this.docs.length - 1) {
          this.currentDoc = this.currentDoc + 1;
        }
        break;
    }
  }

}
