import { Component, ViewChild, Output, EventEmitter } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { NgxFileDropEntry, FileSystemFileEntry } from 'ngx-file-drop';
import { ImageCroppedEvent, base64ToFile } from 'ngx-image-cropper';
import { Snack } from 'src/app/snackbar/model/snack.model';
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
    private apiService: ApiService,
    private modalService: BsModalService
  ) {
  }

  dropped(files: NgxFileDropEntry[]) {
    this.files = files;
    for (const droppedFile of files) {
      if (droppedFile.fileEntry.isFile && this.isFileAllowed(droppedFile.fileEntry.name)) {
        this.fileDropped = true;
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
      } else {
        const snackMsg: Snack = {
          iconClass: 'icon-error',
          msg: 'Allowed file types are .png, .jpeg and .tiff',
          action: [{
            text: "Close",
          }],
          timeout: 5000
        };
        this.dataShare.setSnackbarShow(snackMsg);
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

  isFileAllowed(fileName: string) {
    let isFileAllowed = false;
    const allowedFiles = ['.tiff', '.jpg', '.jpeg', '.png'];
    const regex = /(?:\.([^.]+))?$/;
    const extension = regex.exec(fileName);
    if (undefined !== extension && null !== extension) {
      for (const ext of allowedFiles) {
        if (ext === extension[0]) {
          isFileAllowed = true;
        }
      }
    }
    return isFileAllowed;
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
    if (this.isDefaultImage) {
      form = { 'logo': null };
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
        const snackMsg = {
          iconClass: 'icon-approved',
          msg: msg,
          action: [{
            text: "Close",
          }],
          timeout: 5000
        };
        this.dataShare.setSnackbarShow(snackMsg);
      }
    })
  }
}