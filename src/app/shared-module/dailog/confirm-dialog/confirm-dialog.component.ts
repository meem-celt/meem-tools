import { Component, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { ConfirmDialog } from './dialog.model';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss']
})
export class ConfirmDialogComponent {
  @Output() public actionPerformed = new EventEmitter<Boolean>();
  @ViewChild('confirmDialog', {static: true}) confirmDialog;
  @Input() public data: ConfirmDialog;
  modalRef: BsModalRef;
  
  constructor(private service: ApiService,
    private modalService: BsModalService) { }

  public openDialog() {
    this.modalRef = this.modalService.show(this.confirmDialog, {class: 'modal-dialog-centered modal-md'});
  }

  action(event) {
    if(event) {
      if (this.data.type === DatatableConfig.DELETE) {
        this.delete()
      } else if (this.data.type === DatatableConfig.ARCHIVE) {
        this.archive();
      } else if (this.data.type === DatatableConfig.UNARCHIVE) {
        this.unarchive();
      }
    } else {
      this.modalRef.hide();
    }
  }

  archive() {
    if (this.data.id instanceof Array) {
      this.data.url += 'to_bulk_archive/';
      this.data.id = this.data.id.join(',');
      this.service.bulkArchiveDatatableEndActionsRow(this.data.url, this.data.id).subscribe((result) => {
        this.actionPerformed.emit(true);
        this.modalRef.hide();
      }, error => {
        this.modalRef.hide();
        alert("Either Configurations missing or check for error");
      });
    } else {
      this.service.archiveDatatableEndActionsRow(this.data.url, this.data.id).subscribe((result) => {
        this.actionPerformed.emit(true);
        this.modalRef.hide();
      }, error => {
        this.modalRef.hide();
        alert("Either Configurations missing or check for error");
      });
    }
  }

  unarchive() {
    this.service.unArchiveDatatableEndActionsRow(this.data.url, this.data.id).subscribe((result) => {
      this.actionPerformed.emit(true);
      this.modalRef.hide();
    }, error => {
      this.modalRef.hide();
      alert("Either Configurations missing or check for error");
    });
  }

  delete() {
    this.service.deleteDatatableEndActionsRow(this.data.url, this.data.id).subscribe((result) => {
      this.actionPerformed.emit(true);
      this.modalRef.hide();
    }, error => {
      this.modalRef.hide();
      alert("Either Configurations missing or check for error");
    });
  }

  unarchive() {
    this.service.unArchiveDatatableEndActionsRow(this.data.url, this.data.id).subscribe((result) => {
      this.actionPerformed.emit(true);
      this.modalRef.hide();
    }, error => {
      this.modalRef.hide();
      alert("Either Configurations missing or check for error");
    });
  }

}
