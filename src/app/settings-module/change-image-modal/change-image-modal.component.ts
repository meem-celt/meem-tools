import { Component, ViewChild } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { NgxFileDropEntry, FileSystemFileEntry } from 'ngx-file-drop';
import { ImageCroppedEvent } from 'ngx-image-cropper';

@Component({
  selector: 'app-change-image-modal',
  templateUrl: './change-image-modal.component.html',
  styleUrls: ['./change-image-modal.component.scss']
})
export class ChangeImageModalComponent {
  modalRef: BsModalRef;
  fileDropped: boolean = false;
  newImage: any;
  files: NgxFileDropEntry[] = [];

  @ViewChild('changeImageModal', {static: true}) changeImageModal;
  constructor(private modalService: BsModalService) { }

  dropped(files: NgxFileDropEntry[]) {
    this.fileDropped = true;
    this.files = files;
    for (const droppedFile of files) {
      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {
          let reader = new FileReader();
          this.newImage = file;
          // reader.addEventListener("load", () => {
          //   preview.src = reader.result;
          // }, false);
          reader.readAsDataURL(file);
        })
      }
    }
  }

  imageCropped(event: ImageCroppedEvent) {
    console.log(event.base64);
  }

  closeModal() {
    this.fileDropped = false;
    this.newImage = null;
    this.modalRef.hide();
  }

  openModal() {
    this.modalRef = this.modalService.show(this.changeImageModal, {class: 'modal-dialog-centered modal-md'});
  }

}
