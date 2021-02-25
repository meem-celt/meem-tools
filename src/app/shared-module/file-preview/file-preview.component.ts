import { Component, Input, ViewChild } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-file-preview',
  templateUrl: './file-preview.component.html',
  styleUrls: ['./file-preview.component.scss']
})
export class FilePreviewComponent {
  modalRef: BsModalRef;
  stateSubscription: any;

  // List of Docs
  @Input() docs = []
  currentDoc = 0;

  @ViewChild('filePreviewModal', { static: true }) filePreviewModal;

  constructor(
    private dataShare: DataShareService,
    private modalService: BsModalService
  ) {
    this.stateSubscription = this.dataShare.getFilePreviewModalState().subscribe(result => {
      if (result) {
        this.openModal();
      } 
    })
  }

  ngOnChanges(changes) {
    if (changes && changes.docs.currentValue) {
      this.docs = changes.docs.currentValue;
    }
  }

  openModal() {
    this.modalRef = this.modalService.show(this.filePreviewModal, { class: 'modal-dialog-centered file-preview-modal' });
  }

  viewFullSize() {
    window.open(this.docs[this.currentDoc], "_blank");
  }

  closeModal() {
    this.modalRef.hide();
    this.dataShare.setFilePreviewModalState(false);
  }

  navigate(dir) {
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

  ngOnDestroy() {
    this.stateSubscription.unsubscribe();
  }

}
