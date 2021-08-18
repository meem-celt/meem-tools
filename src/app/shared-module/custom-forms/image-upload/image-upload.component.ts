import { Component, Output, ViewChild, EventEmitter, Input, AfterViewInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { Snack } from 'src/app/snackbar/model/snack.model';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FileSystemFileEntry, NgxFileDropEntry } from 'ngx-file-drop';
import { base64ToFile, ImageCroppedEvent } from 'ngx-image-cropper';

@Component({
  selector: 'app-image-upload',
  templateUrl: './image-upload.component.html',
  styleUrls: ['./image-upload.component.scss']
})
export class ImageUploadComponent implements AfterViewInit {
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
  displayPicture: string;
  valid = true;

  @Output() public imageChanged = new EventEmitter<Boolean>();
  @ViewChild('changeImageModal', { static: true }) changeImageModal;
  constructor(
    private dataShare: DataShareService,
    private modalService: BsModalService
  ) {
  }

  ngAfterViewInit() {
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      this.displayPicture = this.form.controls[this.fields.key].value;
      // this.getBase64Image(this.form.controls[this.fields.key].value);
    }
  }

  dropped(files: NgxFileDropEntry[]) {
    this.files = files;
    for (const droppedFile of files) {
      if (droppedFile.fileEntry.isFile && this.isFileAllowed(droppedFile.fileEntry.name)) {
        this.fileDropped = true;
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {
          this.fileName = file.name;
          let reader = new FileReader();
          this.newImage = file;
          this.formValid = true;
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
    this.valid = this.checkForUserInput();
    if (this.valid) {
      // const form = new FormData();
      let file = new File([base64ToFile(this.image64)], this.fileName);
      this.displayPicture = this.image64;
      // form.append('file', file, this.fileName);
      this.modalRef.hide();
      this.form.controls[this.fields.key].markAsDirty();
      this.form.controls[this.fields.key].markAsTouched();
      this.form.controls[this.fields.key].setValue(file);
      // this.apiService.postGenericAttachments(form).subscribe(result => {
      //   if (result) {
      //     // set value to form Control
      //     this.displayPicture = result['file'];
      //     this.form.controls[this.fields.key].setValue(result['id']);
      //   }
      // });
    }
  }

  // getBase64Image(imgUrl) {
  //   this.http.get(imgUrl, { responseType: 'blob' })
  //     .subscribe(blob => {
  //       const reader = new FileReader();
  //       const binaryString = reader.readAsDataURL(blob);
  //       reader.onload = (event: any) => {
  //         this.image64 = event.target.result;
  //         this.displayPicture = event.target.result;
  //         let file = new File([base64ToFile(this.image64)], "logo.png");
  //         this.form.controls[this.fields.key].setValue(file);
  //       };

  //       reader.onerror = (event: any) => {
  //         console.log("File could not be read: " + event.target.error.code);
  //       };

  //     });
  // }

  // Function to Check Whether User has Entered Value
  checkForUserInput() {
    if (!this.fileDropped) {
      if (this.fields.showIsRequired) {
        this.form.setErrors({ 'customError': 'This is a mandatory field' });
        this.form.controls[this.fields.key].setErrors({ "customError": "This is a mandatory field" });
        return false;
      }
    } else {
      this.form.controls[this.fields.key].setErrors(null);
      return true;
    }
  }

}
