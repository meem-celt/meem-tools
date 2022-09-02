import { Component, Output, ViewChild, EventEmitter, Input, AfterViewInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { UtilsService } from 'src/app/_services/utils.service';
import { FileSystemFileEntry, NgxFileDropEntry } from 'ngx-file-drop';
import { base64ToFile, ImageCroppedEvent } from 'ngx-image-cropper';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { FileSizePipe } from 'src/app/_pipes/file-size/file-size.pipe';

@Component({
  selector: 'app-image-upload',
  templateUrl: './image-upload.component.html',
  styleUrls: ['./image-upload.component.scss']
})
export class ImageUploadComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;

  modalRef: BsModalRef;
  fileDropped: boolean = false;
  fileName: string;
  newImage: any;
  image64: any;
  files: NgxFileDropEntry[] = [];
  isDefaultImage: Boolean = false;
  formValid: Boolean = false;
  displayPicture: string;
  maxUploadSize: number;

  @Output() public imageChanged = new EventEmitter<Boolean>();
  @ViewChild('changeImageModal', { static: true }) changeImageModal;

  constructor(
    private utilService: UtilsService,
    private modalService: BsModalService,
    private preferences: PrefrencesService,
    private fileSizePipe: FileSizePipe
  ) { }

  ngAfterViewInit() {
    this.preferences.getPreferences().subscribe(preferences => {
      if (preferences) {
        const fileExtensionsAllowedForUpload = preferences[preferences.findIndex(x => x['name'] === "file_extensions_allowed_for_upload")]['value'];
        if (fileExtensionsAllowedForUpload?.maxUploadSize) {
          this.maxUploadSize = fileExtensionsAllowedForUpload.maxUploadSize;
        }
      }
      if (this.fields.metaData?.maxUploadSize) {
        this.maxUploadSize = this.fields.metaData.maxUploadSize;
      }
    });
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      this.displayPicture = this.form.controls[this.fields.key].value;
    }
  }

  dropped(files: NgxFileDropEntry[]) {
    this.files = files;
    for (const droppedFile of files) {
      if (droppedFile.fileEntry.isFile && this.utilService.isFileAllowed(droppedFile.fileEntry.name, ['.jpg', '.jpeg', '.png'])) {
        this.fileDropped = true;
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {
          if (!this.maxUploadSize || this.maxUploadSize > file.size) {
            this.fileName = file.name;
            let reader = new FileReader();
            this.newImage = file;
            this.formValid = true;
            reader.readAsDataURL(file);
          } else {
            this.fileDropped = false;
            this.utilService.setToast(`File size is greater than the limit of ${this.fileSizePipe.transform(this.maxUploadSize)}`, 'error');
          }
        })
      } else {
        this.utilService.setToast('Allowed file types are .png, .jpeg', 'error');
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

  uploadImage() {
    let file = new File([base64ToFile(this.image64)], this.fileName);
    this.displayPicture = this.image64;
    this.modalRef.hide();
    this.form.controls[this.fields.key].markAsDirty();
    this.form.controls[this.fields.key].markAsTouched();
    this.form.controls[this.fields.key].setValue(file);
  }
}
