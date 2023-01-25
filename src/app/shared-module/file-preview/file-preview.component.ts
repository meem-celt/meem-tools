import { Component, Input, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Router } from '@angular/router';
import format from 'date-fns/format';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { lastValueFrom } from 'rxjs';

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

  @Output() docReload = new EventEmitter<boolean>();
  currentDoc = 0;
  roLocked: boolean;
  tabs = ["Line Items", "Supporting Documents"];
  currentTab = 0;
  supportingDocs = [];
  filteredSupportingDocs = [];
  docPrototype: any;
  clientDocName: string;
  replaceApi='';
  @ViewChild('filePreviewModal', { static: true }) filePreviewModal;
  @ViewChild('replaceFile') replaceFile: ElementRef;

  constructor(
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private service: ApiService,
    private utilService: UtilsService,
    private clientNameConventionService: ClientNameConventionService,
    private router: Router,
    private mixpanelService: MixpanelService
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
      this.roLocked = this.docs?.[this.currentDoc]?.['is_ro_number_locked'];
      this.getTabs();
      if (changes.docFormGroup && changes.docFormGroup.currentValue) {
        this.docFormGroup = changes.docFormGroup.currentValue;
      }
      this.setDocTypeTitle(this.docFormGroup);
    }
  }

  async openModal() {
    this.clientDocName = await this.utilService.setClientNameConvention("RO");
    this.modalRef = this.modalService.show(this.filePreviewModal, { id: 1, class: 'modal-dialog-centered file-preview-modal', keyboard: false, ignoreBackdropClick: true  });
    this.currentTab = 0;
  }

  openEditModal() {
    if (this.isConfigDisabled) {
      this.utilService.setToast('Approvals need to be revoked to edit this document');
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
        'recordId':  pageId,
      });
    }
  }

  confirmGenerate() {
    const dialogMeta = {
      icon: "icon2-warning",
      title: "Generate " + this.clientDocName + " Document",
      message: "Are you sure you want to generate " + this.clientDocName +" document? This action will permanently lock the Internal "+ this.clientDocName +" number.",
      discardText: "Cancel",
      submitText: "Generate"
    }
    this.utilService.showDialogBox(dialogMeta).subscribe((res) => {
      if(res) {
        this.generateReport();
      }
    });
  }
  
  getTabs() {
    this.tabs = ["Line Items", "Supporting Documents"];
    if (this.docs.length > 0 && this.docs[this.currentDoc]['lineItems']) {
      this.tabs[0] = `${this.tabs[0]} (${this.docs[this.currentDoc]['lineItems'].length})`;
      let id = '';
      this.docs?.length > 1 ? this.docs.forEach(ele => id += ele.id + ',') : id = this.docs[0].id;
      lastValueFrom(this.service.getLeadROSupportDoc(id)).then(result => {
        this.supportingDocs = result['results'];
        this.supportingDocs.forEach(el => {
            el['object_id'] = el['ro'],
            el['file'] = el['document'],
            el['documentName'] = el['name']
        });
        this.filteredSupportingDocs = this.supportingDocs.filter(ele => ele.object_id == this.docs[this.currentDoc]['id']);
        this.tabs[1] = `${this.tabs[1]} (${this.filteredSupportingDocs.length})`;
      });
    }
  }

  downloadZip() {
    lastValueFrom(this.service.getRoAndSupportDocs(this.docs[this.currentDoc]['id'])).then(res => {
      if (res?.body) {
        const blob = new File([res.body], this.docs[this.currentDoc]['name'], { type: 'application/zip' })
        const downloadedFile = window.URL.createObjectURL(blob);
        window.open(downloadedFile, "_self");
        this.utilService.setToast("Successfully downloaded the " + this.clientDocName + " and its associated supporting documents", "success");
      }
    }, err => {
      this.utilService.setToast(this.clientDocName + " and its associated supporting documents could not be downloaded");
    });
  }

  openDeleteModal() {
    if (this.isConfigDisabled) {
      this.utilService.setToast('Approvals need to be revoked to delete this document');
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
      const lineItems = this.docs?.[this.currentDoc]?.['lineItems'] ? this.docs[this.currentDoc]['lineItems'].map(el=> el.id) : [];
      form.append('document', file);
      form.append('lineItems', JSON.stringify(lineItems));
      this.updateDoc(form);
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
        this.title = this.clientDocName + ' Document';
        this.clientNameConventionService.getClientNameConventions().subscribe(result => {
          if (result && Array.isArray(result)) {
            const index = result.findIndex(el => el.identifiers.toLowerCase() === this.title.toLowerCase());
            if (index >= 0) {
              this.title = result[index]['value'].toString();
            }
          }
        });
        this.replaceApi = 'replaceRoDoc';
        break;
      case 'uploadDealGridLeadForm':
        this.title = 'Deal Grid Document';
        this.replaceApi = 'replaceLeadDealGridDoc';
        break;
      case 'uploadSupportingDocsLeadForm':
        this.title = 'Supporting Document';
        this.replaceApi = 'replaceSupportingDoc';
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
      this.dataShare.setPageReload(true);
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
    this.dataShare.setPageReload(true);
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

    if (deleteApiName) {
      lastValueFrom(this.service[deleteApiName](this.docs[this.currentDoc]['id'])).then(res => {
        this.dataShare.setUploadDocsInfo({ type: 'reloadUpload' });
        this.dataShare.closeDialogBox();
        this.closeModal();
        this.utilService.setToast('Document deleted successfully.');
        this.dataShare.setPageReload(true);
      }, error => {
        this.dataShare.closeDialogBox();
        this.closeModal();
        if (error) {
          this.utilService.setToast('Document could not be deleted.');
        }
      });
    }
  }
  
  ngOnDestroy() {
    this.stateSubscription.unsubscribe();
  }

  download() {
    this.utilService.setToast("Successfully downloaded the supporting document", "success");
  }

  updatePrototype(configs: any) {
    if (configs.hasOwnProperty('postPrototype')) {
      this.docs?.[this.currentDoc]?.lineItems ? (this.docs[this.currentDoc].lineItems.forEach(ele => lineItemsIds.push(ele.id))) : '';
      if(this.docPrototype?.['report_parameters']) {
        this.docPrototype['report_parameters']['alias'] = this.docPrototype['report_parameters']['parameters']['name'] = this.docs[this.currentDoc].name + format(new Date(), 'ddMMMyy_HH:mm:ss');
        this.docPrototype['report_parameters']['name'] =  this.clientDocName +' Report' ;
        this.docPrototype['report_parameters']['parameters']['lead'] = this.docs[this.currentDoc].lead?.id ? this.docs[this.currentDoc].lead.id : this.docs[this.currentDoc].lead ;
        this.docPrototype['report_parameters']['parameters']['ro_doc_id'] = this.docs[this.currentDoc].id;
      }
    }
  }

  generateReport() {
    if (!this.roLocked) {
      this.service.postReportDownload(this.docPrototype).subscribe({
        next: () => {
          !this.roLocked ? [this.updateDoc(true, true), this.dataShare.closeDialogBox(), this.utilService.setToast(this.clientDocName +' Document generated successfully' , 'success')] : [this.closeModal(), this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': 'report', 'tab': 1 })];
        },
        error: (err) => {
          this.dataShare.closeDialogBox();
        }
      });
      this.mixPanelReportGeneratedEvent(this.docPrototype.report_parameters);
    } else {
      this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': 'report', 'tab': 1 });
    }
  }

  updateDoc(data: any, lock = false) {
    let lineItemsIds = [];
    this.docs?.[this.currentDoc]?.lineItems ? (this.docs[this.currentDoc].lineItems.forEach(ele => lineItemsIds.push(ele.id))) : '';
    let docData = lock ? { is_ro_number_locked: data, lineItems : JSON.stringify(lineItemsIds) } : data;
    if(this.service?.[this.replaceApi]) {
      this.service[this.replaceApi](this.docs[this.currentDoc]['id'], docData).subscribe(() => {
        !lock ? this.utilService.setToast(this.clientDocName +' Document replaced successfully' , 'success') : this.docReload.emit(true);
        this.closeModal();
        this.dataShare.setPageReload(true);
        !lock ? this.dataShare.setTabReload('Documents') :  this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'paneType': 'report', 'tab': 1 });
      });
    }
  }

  // Function for Mixpanel Tracking
  mixPanelReportGeneratedEvent(params: any) {
    this.mixpanelService.reportGenerated(params.parameters['fileType'], params['alias'], params['name']);
  }
}
