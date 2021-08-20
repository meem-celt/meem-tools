import { Component, Input, ViewChild } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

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

  constructor(
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private service: ApiService,
    private utilService: UtilsService,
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
    this.dataShare.setUploadModal({ 
      'isOpened': true, 
      'formGroupName': this.docFormGroup, 
      'docs': [...this.docs], 
      'currentDoc': this.currentDoc, 
      'isGenericComponent': this.isGenericComponent, 
      'isScreenShotComponent': this.isScreenShotComponent
    });
  }

  openDeleteModal() {
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Delete " + this.title,
      irreversible: true,
      message: 'Are you sure you want to delete this ' + this.title + '?',
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => {}
        }, {
          text: "Delete",
          closeable: false,
          class: "btn btn-danger sbh-14 btn-lg",
          onClick: () => {
            this.deleteDoc();
          }
        }
      ]
    });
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
        break;
      case 'uploadTicketDocs':
        this.title = 'Ticket Attachment';
        break;
    }
  }

  closeModal() {
    this.modalService.hide(1);
    this.dataShare.setFilePreviewModalState({ state: false, index: null });
  }

  dialogCallBack(event) {
    if (event) {
      this.closeModal();
      this.dataShare.setDocumentsTab(true);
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

  closeDeleteModal() {
    this.modalService.hide(2);
  }

  showDeleteSuccessToast() {
    this.utilService.setToast('Document deleted successfully.','success');
    this.closeModal();
    this.dataShare.setDocumentsTab(true);
  }

  showDeleteFailureToast() {
    this.utilService.setToast('Document could not be deleted.','error');
    this.closeModal();
  }

  deleteDoc() {
    if (this.isGenericComponent) {
      if (this.isScreenShotComponent) {
        this.service.deleteScreenshotDoc(this.docs[this.currentDoc]['id']).subscribe(result => {
          this.dataShare.closeDialogBox();
          this.utilService.setToast('Document deleted successfully.', 'success');
          this.dataShare.setDocumentsTab(true);
        }, error => {
          this.dataShare.closeDialogBox();
          if (error) {
            this.utilService.setToast('Document could not be deleted.', 'error');
          }
        });
      } else {
        this.service.deleteGenericDoc(this.docs[this.currentDoc]['id']).subscribe(result => {
          this.dataShare.closeDialogBox();
          this.utilService.setToast('Document deleted successfully.', 'success');
          this.dataShare.setDocumentsTab(true);
        }, error => {
          this.dataShare.closeDialogBox();
          if (error) {
            this.utilService.setToast('Document could not be deleted.', 'error');
          }
        });
      }
    } else {
      switch (this.docFormGroup) {
        case 'uploadROLeadForm':
          this.service.deleteLeadRODoc(this.docs[this.currentDoc]['id']).subscribe(result => {
            this.dataShare.closeDialogBox();
            this.utilService.setToast('Document deleted successfully.', 'success');
            this.dataShare.setDocumentsTab(true);
          }, error => {
            this.dataShare.closeDialogBox();
            if (error) {
              this.utilService.setToast('Document could not be deleted.', 'error');
            }
          });
          break;
        case 'uploadDealGridLeadForm':
          this.service.deleteLeadDealGridDoc(this.docs[this.currentDoc]['id']).subscribe(result => {
            this.dataShare.closeDialogBox();
            this.utilService.setToast('Document deleted successfully.', 'success');
            this.dataShare.setDocumentsTab(true);
          }, error => {
            this.dataShare.closeDialogBox();
            if (error) {
              this.utilService.setToast('Document could not be deleted.', 'error');
            }
          });
          break;
        case 'uploadSupportingDocsLeadForm':
          this.service.deleteLeadSupportingDoc(this.docs[this.currentDoc]['id']).subscribe(result => {
            this.dataShare.closeDialogBox();
            this.utilService.setToast('Document deleted successfully.', 'success');
            this.dataShare.setDocumentsTab(true);
          }, error => {
            this.dataShare.closeDialogBox();
            if (error) {
              this.utilService.setToast('Document could not be deleted.', 'error');
            }
          });
          break;
        case 'uploadTicketDocs':
          this.service.deleteTicketDoc(this.docs[this.currentDoc]['id']).subscribe(result => {
            this.dataShare.closeDialogBox();
              this.utilService.setToast('Document deleted successfully.', 'success');
              this.dataShare.setDocumentsTab(true);
          }, error => {
            this.dataShare.closeDialogBox();
            if (error) {
              this.utilService.setToast('Document could not be deleted.', 'error');
            }
          });
          break;
      }
    }
  }
  
  ngOnDestroy() {
    this.stateSubscription.unsubscribe();
  }
}
