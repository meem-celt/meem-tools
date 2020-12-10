import { Component, ViewChild, Output, EventEmitter } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { NgxFileDropEntry, FileSystemFileEntry } from 'ngx-file-drop';
import { ImageCroppedEvent, base64ToFile } from 'ngx-image-cropper';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-change-image-modal',
  templateUrl: './change-image-modal.component.html',
  styleUrls: ['./change-image-modal.component.scss']
})
export class ChangeImageModalComponent {
  modalRef: BsModalRef;
  fileDropped: boolean = false;
  newImage: any;
  image64: any;
  files: NgxFileDropEntry[] = [];
  isDefaultImage: Boolean = false;
  formValid: Boolean = false;

  @Output() public imageChanged = new EventEmitter<Boolean>();
  @ViewChild('changeImageModal', { static: true }) changeImageModal;
  constructor(
    private dataShare: DataShareService,
    private snackbarService: SnackbarService,
    private apiService: ApiService,
    private modalService: BsModalService
  ) { 
    this.snackbarService.clear();
  }

  dropped(files: NgxFileDropEntry[]) {
    this.fileDropped = true;
    this.files = files;
    for (const droppedFile of files) {
      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {
          let reader = new FileReader();
          this.newImage = file;
          this.formValid = true;
          // reader.addEventListener("load", () => {
          //   preview.src = reader.result;
          // }, false);
          reader.readAsDataURL(file);
        })
      }
    }
  }

  imageCropped(event: ImageCroppedEvent) {
    this.image64 = event.base64;
  }

  reuploadImage() {
    this.fileDropped = false;
    this.newImage = null;
    this.formValid = false;
  }

  closeModal() {
    this.modalRef.hide();
    this.reuploadImage();
  }

  openModal() {
    this.modalRef = this.modalService.show(this.changeImageModal, { class: 'modal-dialog-centered modal-md' });
  }

  uploadImage() {
    let form;
    if(this.isDefaultImage) {
      form = {'logo': null};
    } else {
      if (this.image64) {
        form = new FormData();
        let logo = new File([base64ToFile(this.image64)], 'New-Logo.png');
        form.append('logo', logo, 'New-logo.png');
      }
    }
    this.apiService.uploadOrgLogo(form).subscribe(result => {
      if (result) {
        let msg = this.isDefaultImage ? 'Organization logo has been reset to default successfully!' : 'Organization logo has been changed successfully!';
        this.closeModal();
        this.imageChanged.emit(true);
        this.dataShare.toggleNewOrgLogo(true);
        this.isDefaultImage = false;
        this.snackbarService.add({
          iconClass: 'icon-approved',
          msg: msg,
          action: [
            {
              text: "Close",
              onClick: () => {
                this.snackbarService.clear();  
              }
          }],
          timeout: 5000
        });
      }
    })
  }
}