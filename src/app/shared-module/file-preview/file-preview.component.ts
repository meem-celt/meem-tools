import { Component, Input, ViewChild } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ApiService } from 'src/app/_services/api.service';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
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
  @Input() docs = [];
  @Input() docFormGroup = '';
  @Input() isGenericComponent;
  @Input() isScreenShotComponent;
  @Input() title = '';
  currentDoc = 0;

  @ViewChild('filePreviewModal', { static: true }) filePreviewModal;
  @ViewChild('deleteModal', { static: true }) deleteModal;

  constructor(
    private service: ApiService,
    private snackbarService: SnackbarService,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private clientNameConventionService: ClientNameConventionService
  ) {
    this.stateSubscription = this.dataShare.getFilePreviewModalState().subscribe(result => {
      if (result['state'] === true) {
        this.openModal();
        this.currentDoc = result['index'];
      }
    })
  }

  ngOnChanges(changes) {
    if (changes && changes.docs && changes.docs.currentValue) {
      this.docs = [...changes.docs.currentValue];
      if (changes.docFormGroup && changes.docFormGroup.currentValue) {
        this.docFormGroup = changes.docFormGroup.currentValue;
      }
      this.setDocTypeTitle(this.docFormGroup);
    }
  }

  openModal() {
    this.modalRef = this.modalService.show(this.filePreviewModal, { id: 1, class: 'modal-dialog-centered file-preview-modal', keyboard: false, ignoreBackdropClick: true  });
  }

  openEditModal() {
    this.closeModal();
    this.dataShare.setUploadModal({ 'isOpened': true, 'formGroupName': this.docFormGroup, 'docs': [...this.docs], 'currentDoc': this.currentDoc, 'isGenericComponent': this.isGenericComponent, 'isScreenShotComponent': this.isScreenShotComponent });
  }

  openDeleteModal() {
    this.modalRef = this.modalService.show(this.deleteModal, { id: 2, class: 'modal-dialog-centered delete-modal' , keyboard: false, ignoreBackdropClick: true  })
  }

  viewFullSize(url) {
    window.open(url, "_blank");
  }

  checkIfImage(filename) {
    if(filename) {
      if (!filename.match(/.(jpg|jpeg|png|gif)$/i)) {
        return false;
      } else {
        return true;
      }
    }
  }

  setDocTypeTitle(form) {
    switch (form) {
      case 'uploadROLeadForm':
        this.title = 'RO Document';
        this.clientNameConventionService.getClientNameConventions().subscribe(result => {
          if (result && Array.isArray(result)) {
            const index = result.findIndex(el => el.identifiers.toLowerCase() === this.title.toLowerCase());
            if (index >= 0) {
              this.title = result[index]['value'].toString();
            }
          }
        });
        break;
      case 'uploadDealGridLeadForm':
        this.title = 'Deal Grid Document';
        break;
      case 'uploadSupportingDocsLeadForm':
        this.title = 'Supporting Document';
      case 'uploadTicketDocs':
        this.title = 'Document';
        break;
      case 'uploadTicketDocs':
        this.title = 'Ticket Attachment';
        break;
    }
  }

  closeModal() {
    this.modalService.hide(1);
    this.modalService.hide(2);
    this.dataShare.setFilePreviewModalState({ state: false, index: null });
  }

  closeDeleteModal() {
    this.modalService.hide(2);
  }

  showDeleteSuccessToast() {
    this.snackbarService.add({
      msg: 'Document deleted successfully.',
      action: [
        {
          text: "Close",
          onClick: () => {
            this.snackbarService.clear();
          }
        }],
      timeout: 2000
    });
    this.closeModal();
    setTimeout(() => {
      window.location.reload();
    }, 2500)
  }

  showDeleteFailureToast() {
    this.snackbarService.add({
      msg: 'Document could not be deleted.',
      action: [
        {
          text: "Close",
          onClick: () => {
            this.snackbarService.clear();
          }
        }],
      timeout: 2000
    });
    this.closeModal();
  }

  deleteDoc() {
    if (this.isGenericComponent) {
      if (this.isScreenShotComponent) {
        this.service.deleteScreenshotDoc(this.docs[this.currentDoc]['id']).subscribe(result => {
          this.showDeleteSuccessToast();
        }, error => {
          if (error) {
            this.showDeleteFailureToast();
          }
        });
      } else {
        this.service.deleteGenericDoc(this.docs[this.currentDoc]['id']).subscribe(result => {
          this.showDeleteSuccessToast();
        }, error => {
          if (error) {
            this.showDeleteFailureToast();
          }
        });
      }
    } else {
      switch (this.docFormGroup) {
        case 'uploadROLeadForm':
          this.service.deleteLeadRODoc(this.docs[this.currentDoc]['id']).subscribe(result => {
            if (result) {
              this.showDeleteSuccessToast();
            }
          }, error => {
            if (error) {
              this.showDeleteFailureToast();
            }
          })
          break;
        case 'uploadDealGridLeadForm':
          this.service.deleteLeadDealGridDoc(this.docs[this.currentDoc]['id']).subscribe(result => {
            if (result) {
              this.showDeleteSuccessToast();
            }
          }, error => {
            if (error) {
              this.showDeleteFailureToast();
            }
          })
          break;
        case 'uploadSupportingDocsLeadForm':
          this.service.deleteLeadSupportingDoc(this.docs[this.currentDoc]['id']).subscribe(result => {
            if (result) {
              this.showDeleteSuccessToast();
            }
          }, error => {
            if (error) {
              this.showDeleteFailureToast();
            }
          });
          break;
        case 'uploadTicketDocs':
          this.service.deleteTicketDoc(this.docs[this.currentDoc]['id']).subscribe(result => {
            if (result) {
              this.showDeleteSuccessToast();
            }
          }, error => {
            if (error) {
              this.showDeleteFailureToast();
            }
          });
          break;
      }
    }
  }

  navigate(dir) {
    switch (dir) {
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