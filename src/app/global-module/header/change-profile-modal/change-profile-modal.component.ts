import { Component, ViewChild, Output, EventEmitter } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { NgxFileDropEntry, FileSystemFileEntry } from 'ngx-file-drop';
import { ImageCroppedEvent, base64ToFile } from 'ngx-image-cropper';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-change-profile-modal',
  templateUrl: './change-profile-modal.component.html',
  styleUrls: ['./change-profile-modal.component.scss']
})
export class ChangeProfileModalComponent {
  modalRef: BsModalRef;
  fileDropped: boolean = false;
  newImage: any;
  image64: any;
  files: NgxFileDropEntry[] = [];
  isDefaultImage: Boolean = false;
  formValid: Boolean = false;

	@Output() public imageChanged = new EventEmitter<Boolean>();
  @ViewChild('changeProfileModal', { static: true }) changeProfileModal;

  constructor(
    private utilService: UtilsService,
    private apiService: ApiService,
    private modalService: BsModalService
  ) { }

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
          reader.readAsDataURL(file);
        })
      } else {
        this.utilService.setToast('Allowed file types are .png and .jpeg ', 'error');
      }
    }
  }

  imageCropped(event: ImageCroppedEvent) {
    this.image64 = event.base64;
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
    this.modalRef = this.modalService.show(this.changeProfileModal, { class: 'modal-dialog-centered modal-md' });
  }

  uploadImage() {
    let form;
    if (this.isDefaultImage) {
      form = {'display_picture': null};
    } else {
      if (this.image64) {
        form = new FormData();
        let display_picture = new File([base64ToFile(this.image64)], 'New_Display_Picture.png');
        form.append('display_picture', display_picture, 'New_Display_Picture.png');
      }
    }

    this.apiService.editUserProfile(form).subscribe(result => {
      if (result) {
        let msg = this.isDefaultImage ? 'Your profile picture has been reset to default successfully!' : 'Your profile picture has been changed successfully!';
        this.closeModal();
        this.isDefaultImage = false;
        this.utilService.setToast(msg, 'success');
        this.apiService.getUserProfileDetails().subscribe(result => {            
          localStorage.setItem('userProfileDetails', JSON.stringify(result));
          this.imageChanged.emit(true);
        });
      }
    })
  }
}
