import { Component, Output, ViewChild, EventEmitter, Input, SimpleChanges } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { UtilsService } from 'src/app/_services/utils.service';
import { FileSystemFileEntry, NgxFileDropEntry } from 'ngx-file-drop';
import { base64ToFile, ImageCroppedEvent } from 'ngx-image-cropper';
import { Subscription } from 'rxjs';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FieldControlService } from '../_service/field-control.service';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-image-upload',
  templateUrl: './image-upload.component.html',
  styleUrls: ['./image-upload.component.scss']
})
export class ImageUploadComponent {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @Input() formUrl: string;
  modalRef: BsModalRef;
  fileDropped: boolean = false;
  fileName: string;
  newImage: any;
  image64: any;
  files: NgxFileDropEntry[] = [];
  isDefaultImage: Boolean = false;
  formValid: Boolean = false;
  displayPicture: string;
  docSubscription: Subscription;
  upload = false;
  @Output() public imageChanged = new EventEmitter<Boolean>();
  @ViewChild('changeImageModal', { static: true }) changeImageModal;

  constructor(
    private utilService: UtilsService, private modalService: BsModalService,
    private dataShare: DataShareService, private fieldCS: FieldControlService,
    private api: ApiService
  ) {
    this.dataShare.getUploadDocsAfterCreate().subscribe(result => {
      if (this.upload && this.fields?.formURL) {
        this.upload = false;
        this.submitForm(result);
      }
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes.fields.currentValue){
      this.displayPicture = this.fields.value;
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
        this.utilService.setToast('Allowed file types are .png and .jpeg ', 'error');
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
    if (document.getElementsByClassName('modal-upload')?.length) {
      if ((document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling as HTMLElement).className.includes('modal-backdrop')) {
        (document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling as HTMLElement).style.removeProperty('z-index');
      } else {
        (document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling.previousElementSibling as HTMLElement).style.removeProperty('z-index');
      }
    }
    this.modalRef.hide();
    this.reuploadImage();
  }

  openModal() {
    this.modalRef = this.modalService.show(this.changeImageModal, { class: 'modal-upload modal-dialog-centered modal-md', keyboard: false, ignoreBackdropClick: true });
    document.getElementsByClassName('modal-upload')[0].parentElement.style.zIndex = '1053';
    if (document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling.className.includes('modal-backdrop')) {
      (document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling as HTMLElement).style.zIndex = '1052';
    } else {
      (document.getElementsByClassName('modal-upload')[0].parentElement.previousElementSibling.previousElementSibling as HTMLElement).style.zIndex = '1052';
    }
  }

  submitForm(data) {
    let values = {};
    let file = new File([base64ToFile(this.image64)], this.fileName);
    values[this.fields.key] = file;
    values = this.fieldCS.toFormDataFromJSON(values);
    this.api.patchFormDataBaseURL(this.fields['formURL'], data.navigateId, values).subscribe((result) => { }, (error) => {
      this.utilService.setToast(this.fields.errorLabel, 'error')
    });
  }

  uploadImage() {
    this.upload = true;
    this.displayPicture = this.image64;
    this.modalRef.hide();
    this.form.controls[this.fields.key].markAsDirty();
    this.form.controls[this.fields.key].markAsTouched();
    this.form.controls[this.fields.key].setErrors(null);
  }
}
