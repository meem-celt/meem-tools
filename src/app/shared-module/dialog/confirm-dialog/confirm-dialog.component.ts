import { Component, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { ConfirmDialog } from './dialog.model';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';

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
    private snackbar: SnackbarService,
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
      } else if (this.data.type === DatatableConfig.DELETE_DOCUMENT) {
        this.deleteDocument();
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

  delete() {
    this.service.deleteDatatableEndActionsRow(this.data.url, this.data.id).subscribe((result) => {
      this.actionPerformed.emit(true);
      this.modalRef.hide();
    }, error => {
      this.modalRef.hide();
      if (error && "status" in error && error["status"] == 405 && "error" in error && "message" in error["error"]) {
        this.snackbar.add({
          msg: error["error"]['message'],
          action: [
            {
              text: "Close",
              onClick: () => {
                this.snackbar.clear();
              }
            }],
          timeout: 2000
        });
      } else {
        alert("Either Configurations missing or check for error");
      }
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

  deleteDocument() {
    if (this.data.id[0] == 'true') {
      if (this.data.id[1] == 'true') {
        this.service.deleteScreenshotDoc(this.data.id[3]).subscribe(result => {
          this.actionPerformed.emit(true);
          this.modalRef.hide();
          this.toast('Document deleted successfully.');
        }, error => {
          if (error) {
            this.modalRef.hide();
            this.toast('Document could not be deleted.');
          }
        });
      } else {
        this.service.deleteGenericDoc(this.data.id[3]).subscribe(result => {
          this.actionPerformed.emit(true);
          this.modalRef.hide();
          this.toast('Document deleted successfully.');
        }, error => {
          if (error) {
            this.modalRef.hide();
            this.toast('Document could not be deleted.');
          }
        });
      }
    } else {
      switch (this.data.id[2]) {
        case 'uploadROLeadForm':
          this.service.deleteLeadRODoc(this.data.id[3]).subscribe(result => {
            this.actionPerformed.emit(true);
            this.modalRef.hide();
            this.toast('Document deleted successfully.');
          }, error => {
            if (error) {
              this.modalRef.hide();
              this.toast('Document could not be deleted.');
            }
          });
          break;
        case 'uploadDealGridLeadForm':
          this.service.deleteLeadDealGridDoc(this.data.id[3]).subscribe(result => {
            this.actionPerformed.emit(true);
            this.modalRef.hide();
            this.toast('Document deleted successfully.');
          }, error => {
            if (error) {
              this.modalRef.hide();
              this.toast('Document could not be deleted.');
            }
          });
          break;
        case 'uploadSupportingDocsLeadForm':
          this.service.deleteLeadSupportingDoc(this.data.id[3]).subscribe(result => {
            this.actionPerformed.emit(true);
            this.modalRef.hide();
            this.toast('Document deleted successfully.');
          }, error => {
            if (error) {
              this.modalRef.hide();
              this.toast('Document could not be deleted.');
            }
          });
          break;
        case 'uploadTicketDocs':
          this.service.deleteTicketDoc(this.data.id[3]).subscribe(result => {
            this.actionPerformed.emit(true);
            this.modalRef.hide();
            this.toast('Document deleted successfully.');
          }, error => {
            if (error) {
              this.modalRef.hide();
              this.toast('Document could not be deleted.');
            }
          });
          break;
      }
    }
  }

  toast(message) {
    this.snackbar.add({
      msg: message,
      action: [
        {
          text: "Close",
          onClick: () => {
            this.snackbar.clear();
          }
        }],
      timeout: 2000
    });
  }
}