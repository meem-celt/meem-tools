import { Component, Output, EventEmitter, ViewChild } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { META_MODAL_CONSTANTS } from './metadata-modal.constants';

@Component({
  selector: 'populate-metadata-modal',
  templateUrl: './populate-metadata-modal.component.html',
  styleUrls: ['./populate-metadata-modal.component.scss']
})
export class PopulateMetadataModalComponent {

  modalRef: BsModalRef;
  id = null;
  header = '';
  message = '';
  key = '';
  modalSubscription;

  @Output() public populateFromMetadata = new EventEmitter<{}>();
  @ViewChild('populateMetadataModal', { static: true }) populateMetadataModal;

  constructor(
    private dataShare: DataShareService,
    private modalService: BsModalService
  ) {
    this.modalSubscription = this.dataShare.getPopulateMetadataModal().subscribe(result => {
      if (result['isOpened']) {
        this.id = result['id'];
        this.key = result['key'];
        this.header = META_MODAL_CONSTANTS[this.key]['header'];
        this.message = META_MODAL_CONSTANTS[this.key]['message'];
        this.openModal();
      }
    })
  }

  closeModal(val) {
    if (val) {
      // handle event emitter case
      this.populateFromMetadata.emit({'id': this.id, 'key': this.key});
    }
    this.modalRef.hide();
    this.dataShare.setPopulateMetadataModal({'isOpened': false, 'id': null, 'key': null});
  }

  openModal() {
    this.modalRef = this.modalService.show(this.populateMetadataModal, { class: 'modal-dialog-centered modal-md', keyboard: false, ignoreBackdropClick: true });
  }

  ngOnDestroy() {
    this.modalSubscription.unsubscribe();
  }

}
