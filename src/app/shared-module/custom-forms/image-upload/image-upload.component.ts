import { Component, Output, ViewChild, EventEmitter, Input, AfterViewInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { FileSystemFileEntry, NgxFileDropEntry } from 'ngx-file-drop';
import { base64ToFile, ImageCroppedEvent } from 'ngx-image-cropper';
import { ApiService } from 'src/app/_services/api.service';
import { HttpClient } from '@angular/common/http';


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

  @Output() public imageChanged = new EventEmitter<Boolean>();
  @ViewChild('changeImageModal', { static: true }) changeImageModal;
  constructor(
    private apiService: ApiService,
    private http: HttpClient,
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
    // const form = new FormData();
    let file = new File([base64ToFile(this.image64)], this.fileName);
    this.displayPicture = this.image64;
    // form.append('file', file, this.fileName);
    this.modalRef.hide();
    this.form.controls[this.fields.key].setValue(file);
    // this.apiService.postGenericAttachments(form).subscribe(result => {
    //   if (result) {
    //     // set value to form Control
    //     this.displayPicture = result['file'];
    //     this.form.controls[this.fields.key].setValue(result['id']);
    //   }
    // });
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

}
