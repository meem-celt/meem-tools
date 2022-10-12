import { Component, Input, ViewChild, ElementRef } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Router } from '@angular/router';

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
  @Input() isConfigDisabled = false;
  @Input() permission: string;
  currentDoc = 0;

  tabs = ["Line Items", "Supporting Documents"];
  currentTab = 0;
  supportingDocs = [];

  @ViewChild('filePreviewModal', { static: true }) filePreviewModal;
  @ViewChild('replaceFile') replaceFile: ElementRef;

  constructor(
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private service: ApiService,
    private utilService: UtilsService,
    private clientNameConventionService: ClientNameConventionService,
    private router: Router,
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
      this.getTabs();
      if (changes.docFormGroup && changes.docFormGroup.currentValue) {
        this.docFormGroup = changes.docFormGroup.currentValue;
      }
      this.setDocTypeTitle(this.docFormGroup);
    }
  }

  openModal() {
    this.modalRef = this.modalService.show(this.filePreviewModal, { id: 1, class: 'modal-dialog-centered file-preview-modal', keyboard: false, ignoreBackdropClick: true  });
    this.currentTab = 0;
  }

  openEditModal() {
    if (this.isConfigDisabled) {
      this.utilService.setToast('Approvals need to be revoked to edit this document', 'error');
    } else {
      this.closeModal();
      let routes = this.router.url.split('/');
      const pageId = routes[routes.length - 1];
      this.dataShare.setUploadModal({ 
        'isOpened': true, 
        'formGroupName': this.docFormGroup, 
        'docs': [...this.docs], 
        'supportingDocs': [...this.supportingDocs],
        'currentDoc': this.currentDoc, 
        'isGenericComponent': this.isGenericComponent, 
        'isScreenShotComponent': this.isScreenShotComponent,
        'recordId':  pageId
      });
    }
  }

  getTabs() {
    this.tabs = ["Line Items", "Supporting Documents"];
    if (this.docs.length > 0 && this.docs[this.currentDoc]['lineItems']) {
      this.tabs[0] = `${this.tabs[0]} (${this.docs[this.currentDoc]['lineItems'].length})`;
      this.service.getSupportingDocsForRODoc(this.docs[this.currentDoc]['id']).subscribe(result => {
        this.tabs[1] = `${this.tabs[1]} (${result['recordsTotal']})`;
        this.supportingDocs = result['results'];
      })
    }
  }

  downloadZip() {
    this.service.getRoAndSupportDocs(this.docs[this.currentDoc]['id']).subscribe(result => {
      this.utilService.setToast("RO and Supporting Documents downloaded successfully", "success");
    })
  }

  openDeleteModal() {
    if (this.isConfigDisabled) {
      this.utilService.setToast('Approvals need to be revoked to delete this document', 'error');
    } else {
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
  }

  viewFullSize(url) {
    window.open(url, "_blank");
  }

  handleFileReplace(files: any) {
    for (let i = 0; i < files.files.length; i++) {
      const file = files.files[i];
      let form = new FormData();
      form.append('document', file);
      this.service.replaceRoDoc(this.docs[this.currentDoc]['id'], form).subscribe(result => {
        this.utilService.setToast('RO Document replaced successfully', 'success');
        this.closeModal();
        this.dataShare.setTabReload('Documents');
      })
    }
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
      default:
        this.title = 'Document';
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
    this.getTabs();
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
    let deleteApiName = '';
    if (this.isGenericComponent) {
      if (this.isScreenShotComponent) {
        deleteApiName = 'deleteScreenshotDoc';
      } else {
        deleteApiName = 'deleteGenericDoc';
      }
    } else {
      switch (this.docFormGroup) {
        case 'uploadROLeadForm':
          deleteApiName = 'deleteLeadRODoc';
          break;
        case 'uploadDealGridLeadForm':
          deleteApiName = 'deleteLeadDealGridDoc';
          break;
        case 'uploadSupportingDocsLeadForm':
          deleteApiName = 'deleteLeadSupportingDoc';
          break;
        case 'uploadTicketDocs':
          deleteApiName = 'deleteTicketDoc';
          break;
      }
    }

    if(deleteApiName) {
      this.service[deleteApiName](this.docs[this.currentDoc]['id']).subscribe(result => {
        this.dataShare.setUploadDocsInfo({ type: 'reloadUpload' });
            this.dataShare.closeDialogBox();
        this.closeModal();
              this.utilService.setToast('Document deleted successfully.', 'success');
              this.dataShare.setDocumentsTab(true);
          }, error => {
            this.dataShare.closeDialogBox();
        this.closeModal();
            if (error) {
              this.utilService.setToast('Document could not be deleted.', 'error');
            }
          });
    }
  }
  
  ngOnDestroy() {
    this.stateSubscription.unsubscribe();
  }
}
