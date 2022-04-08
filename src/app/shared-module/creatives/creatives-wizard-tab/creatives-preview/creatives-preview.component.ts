import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FileSystemFileEntry, NgxFileDropEntry } from 'ngx-file-drop';
import { FileSizePipe } from 'src/app/_pipes/file-size/file-size.pipe';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'creatives-preview',
  templateUrl: './creatives-preview.component.html',
  styleUrls: ['./creatives-preview.component.scss']
})
export class CreativesPreviewComponent implements OnChanges {
  @Output() setData = new EventEmitter<any>();
  @Output() isFormValid = new EventEmitter<boolean>();
  @Input() externalData: any;
  @Input() creativeTypes: any;
  @Input() creativeFileFormats: any;
  @Input() creativeType: string;
  acceptedFileFormats: string = '';
  form: FormGroup;
  fileSize: string;
  submit = 0;

  constructor(private util: UtilsService, private fileSizePipe: FileSizePipe) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes?.creativeFileFormats?.currentValue) {
      const format = changes.creativeFileFormats.currentValue;
      this.acceptedFileFormats = '.' + format.image.replace(/,/g,',.') + ',.' + format.video.replace(/,/g,',.');
    }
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
    if (droppedFile?.fileEntry?.isFile) {
      const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
      fileEntry.file((file: File) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = () => {
          file['url'] = reader.result;
        }
        this.handleFileUpload(file);
      });
    }
  }

  handleFileUpload(file: any) {
    let type: any;
    if (this.util.isFileExtensionMatching(file?.name, this.creativeFileFormats.image)) {
      type = this.creativeTypes?.filter((type: any) => type?.key == "image")[0];
    } else if (this.util.isFileExtensionMatching(file?.name, this.creativeFileFormats.video)) {
      type = this.creativeTypes?.filter((type: any) => type?.key == "video")[0];
    } else {
      this.util.setToast('The uploaded file format is not supported.', 'error');
      return;
    }
    this.fileSize = this.fileSizePipe.transform(file?.size);
    this.saveData({
      'type': type,
      'name': (file?.name ? file.name.slice(0, file.name.lastIndexOf('.')) : ''),
      'fileSize': this.fileSize,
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
