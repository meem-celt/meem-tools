import { Component, Input, OnInit } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BulkEditModalComponent } from '../bulk-edit-modal/bulk-edit-modal.component';

@Component({
  selector: 'app-bulk-edit-btn',
  templateUrl: './bulk-edit-btn.component.html',
})
export class BulkEditBtnComponent {

  @Input() selectedRows: any[];
  @Input() bulkEditConfig: any = {};

  constructor(
    private modalService: BsModalService,
  ) { }

  openBulkEditModal() {
    this.modalService.show(BulkEditModalComponent, {
      id: 15, class: 'modal-dialog-centered modal-md bulk-edit-modal-width',
      ignoreBackdropClick: true, keyboard: false, initialState: {selectedRows: this.selectedRows, bulkEditConfig: this.bulkEditConfig }
    });
  }

}
