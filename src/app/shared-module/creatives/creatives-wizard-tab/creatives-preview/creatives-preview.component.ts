import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { FileSystemFileEntry, NgxFileDropEntry } from 'ngx-file-drop';
import { FileSizePipe } from 'src/app/_pipes/file-size/file-size.pipe';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'creatives-preview',
  templateUrl: './creatives-preview.component.html',
  styleUrls: ['./creatives-preview.component.scss']
})
export class CreativesPreviewComponent implements OnInit {
  @Output() setData = new EventEmitter<any>();
  @Output() isFormValid = new EventEmitter<boolean>();
  @Input() externalData: any;
  @Input() creativeTypes: any;
  @Input() creativeFileFormats: any;
  @Input() maxUploadSize: number = 0;
  @Input() creativeType: string;
  acceptedFileFormats: string = '';
  form: UntypedFormGroup;
  submit = 0;

  constructor(private utilService: UtilsService, private fileSizePipe: FileSizePipe, private service: ApiService) { }

  ngOnInit(): void {
    this.acceptedFileFormats = '.';
    for (let key in this.creativeFileFormats) {
      this.acceptedFileFormats += this.creativeFileFormats[key].replace(/,/g,',.') + ',.';
    }
    this.acceptedFileFormats = this.acceptedFileFormats.slice(0, -2);

    // Get max file upload size, if configured. 
    this.service.getConstants().subscribe(result => {
      const DATA_UPLOAD_MAX_MEMORY_SIZE = result.find(el => el['DATA_UPLOAD_MAX_MEMORY_SIZE']) ? result.find(el => el['DATA_UPLOAD_MAX_MEMORY_SIZE'])['DATA_UPLOAD_MAX_MEMORY_SIZE'] : [];
      if (DATA_UPLOAD_MAX_MEMORY_SIZE && DATA_UPLOAD_MAX_MEMORY_SIZE.length > 0) {
        this.maxUploadSize = DATA_UPLOAD_MAX_MEMORY_SIZE.find(item => item['id'] === 'DATA_UPLOAD_MAX_MEMORY_SIZE') ? DATA_UPLOAD_MAX_MEMORY_SIZE.find(item => item['id'] === 'DATA_UPLOAD_MAX_MEMORY_SIZE')['name'] : 0;
        if (!this.maxUploadSize) {
          this.maxUploadSize = 0;
        }
      }
    });
  }

  resetPreview() {
    this.saveData({
      'file': null
    });
    this.isFormValid.emit(false);
  }

  showPreview(url: string) {
    window.open(url, '_blank');
  }

  dropped(files: NgxFileDropEntry[]) {
    let droppedFile = files[0];
    if (droppedFile?.fileEntry?.isFile && this.utilService.isFileAllowed(droppedFile.fileEntry.name, this.acceptedFileFormats.split(','))) {
      const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
      fileEntry.file((file: File) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = () => {
          file['file'] = reader.result;
        }
        this.handleFileUpload(file);
      });
    } else {
      this.utilService.setToast('Allowed file types are ' + this.acceptedFileFormats.replace(/,/g, ', '), 'error');
    }
  }

  handleFileUpload(file: any) {
    let type: any;
    for (let key in this.creativeFileFormats) {
      if (this.utilService.isFileExtensionMatching(file?.name, this.creativeFileFormats[key])) {
        type = this.creativeTypes?.filter((type: any) => type?.key == key)[0];
        break;
      }
    }

    if (file.size > this.maxUploadSize && this.maxUploadSize) {
      this.utilService.setToast(`Creative cannot be uploaded as the file size is greater than the limit of ${this.fileSizePipe.transform(this.maxUploadSize)}`, 'error');
      return;
    }

    this.saveData({
      'type': type,
      'name': (file?.name ? file.name.slice(0, file.name.lastIndexOf('.')) : ''),
      'size': this.fileSizePipe.transform(file?.size),
      'file': file
    });
    this.isFormValid.emit(true);
  }

  handleLinkClick(type: any) {
    let creativeType: any;
    switch (type) {
      case 'videoVastURL':
        creativeType = this.creativeTypes?.filter((type: any) => type?.key == "videoVastURL")[0];
        break;
      case 'asset':
        creativeType = this.creativeTypes?.filter((type: any) => type?.key == "image")[0];
        break;
    }
    this.saveData({
      'type': creativeType
    });
  }

  saveData(event: any) {
    this.externalData = Object.assign(this.externalData, event);
    this.setData.emit(event);
  }

  setValidation(valid: boolean) {
    this.isFormValid.emit(valid);
    this.submit++;
  }
}
