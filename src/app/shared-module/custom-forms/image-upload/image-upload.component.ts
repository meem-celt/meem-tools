import { Component, Output, ViewChild, EventEmitter, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { FileSystemFileEntry, NgxFileDropEntry } from 'ngx-file-drop';
import { base64ToFile, ImageCroppedEvent } from 'ngx-image-cropper';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-image-upload',
  templateUrl: './image-upload.component.html',
  styleUrls: ['./image-upload.component.scss']
})
export class ImageUploadComponent {
  @Input() fields: any;
  @Input() form: FormGroup; 
  
  modalRef: BsModalRef;
  fileDropped: boolean = false;
  fileName: string;
  newImage: any;
  image64: any;
  files: NgxFileDropEntry[] = [];
  isDefaultImage: Boolean = false;
  formValid: Boolean = false;
  displayPicture: string = "./assets/images/DashboardEmptyState.svg"

  @Output() public imageChanged = new EventEmitter<Boolean>();
  @ViewChild('changeImageModal', { static: true }) changeImageModal;
  constructor(
    private apiService: ApiService,
    private modalService: BsModalService
  ) { 
  }

  dropped(files: NgxFileDropEntry[]) {
    this.fileDropped = true;
    this.files = files;
    for (const droppedFile of files) {
      if (droppedFile.fileEntry.isFile) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {
          this.fileName = file.name;
          let reader = new FileReader();
          this.newImage = file;
          this.formValid = true;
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
    const form = new FormData();
    let file = new File([base64ToFile(this.image64)], this.fileName);
    form.append('file', file, this.fileName);
    this.modalRef.hide();
    this.apiService.postGenericAttachments(form).subscribe(result => {
      if (result) {
        // set value to form Control
        this.displayPicture = result['file'];
        this.form.controls[this.fields.key].setValue(result['id']);
      }
    });
  }

}
