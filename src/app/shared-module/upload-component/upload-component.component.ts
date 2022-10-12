import { Component, OnChanges, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { NgxFileDropEntry, FileSystemFileEntry } from 'ngx-file-drop';
import { ApiService } from 'src/app/_services/api.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-upload-component',
  templateUrl: './upload-component.component.html',
  styleUrls: ['./upload-component.component.scss']
})
export class UploadComponent implements OnChanges {
  @Output() fileUploaded = new EventEmitter<any>();
  @Output() currentFileIndex = new EventEmitter<number>();
  @Output() fileRemoved = new EventEmitter<number>();
  @Output() deleteFile = new EventEmitter<number>();
  @ViewChild('replaceFile') replaceFile: ElementRef;
  @Input() editMode: boolean; 
  @Input() showFileUploadInEditMode: boolean = false;
  @Input() form: any;
  @Input() initFileIndex: number;
  @Input() inputFilesArray: any;
  @Input() copiedFiles: any;
  files: NgxFileDropEntry[] = [];
  filesArray = [];
  activeIndex = -1;
  acceptedFileFormats = '*';

  constructor(private preferences: PrefrencesService, private utilService: UtilsService, private service: ApiService) { 
    this.preferences.getPreferences().subscribe(preferences => {
      if (preferences) {
        const fileExtensionsAllowedForUpload = preferences[preferences.findIndex(x => x['name'] === "file_extensions_allowed_for_upload")]['value'];
        if (fileExtensionsAllowedForUpload && fileExtensionsAllowedForUpload['global_extensions'] && fileExtensionsAllowedForUpload['global_extensions'].length) {
          this.acceptedFileFormats = '.';
          fileExtensionsAllowedForUpload['global_extensions'].forEach((extension: string) => {
            this.acceptedFileFormats += extension + ',.';
          });
          this.acceptedFileFormats.slice(0, -2);
        }
      }
    });
  }

  dropped(files: NgxFileDropEntry[]) {
    this.files = files;
    for (const droppedFile of files) {
      if (droppedFile.fileEntry.isFile && (this.acceptedFileFormats == '*' || this.utilService.isFileAllowed(droppedFile.fileEntry.name, this.acceptedFileFormats.split(',')))) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {

          const reader = new FileReader();
          reader.readAsDataURL(file);

          reader.onloadend = () => {
            file['url'] = reader.result;
          }

          this.filesArray.push(file);
          // Increment active index, switch context to new file.
          this.activeIndex = this.filesArray.length - 1;
          this.setActiveTab(this.activeIndex);
          this.fileUploaded.emit(file);
        });
      } else {
        this.utilService.setToast('Allowed file types are ' + this.acceptedFileFormats.replace(/,/g, ', '), 'error');
      }
    }
  }

  handleFileReplace(files: any) {
    for (let i = 0; i < files.files.length; i++) {
      const file = files.files[i];
      let form = new FormData();
      form.append('document', file);
      this.service.replaceRoDoc(this.filesArray[this.activeIndex]['id'], form).subscribe(result => {
        this.utilService.setToast('RO Document replaced successfully', 'success');
      })
    }
  }

  checkIfImage(filename) {
    if(filename) {
      if (!filename.match(/.(jpg|jpeg|png|gif)$/i)) {
        return false;
      } else {
        return true;
      }
    }
  }

  deleteFileInEditMode(i) {
    this.deleteFile.emit(i);
  }

  removeFile(i) {
    this.filesArray.splice(i, 1);
    this.fileRemoved.emit(i);
    if (this.filesArray.length > 1) {
      if (i === 0) {
        this.setActiveTab(0);
      } else {
        this.setActiveTab(i - 1);
      }
    } else if (this.filesArray.length === 1){
      this.setActiveTab(0);
    } else {
      this.setActiveTab(-1);
    }
  }

  setActiveTab(index) {
    this.activeIndex = index;
    this.currentFileIndex.emit(this.activeIndex);
  }

  ngOnChanges(changes) {
      if (changes && changes.inputFilesArray && changes.inputFilesArray.currentValue !== undefined) {
        this.filesArray = [...changes.inputFilesArray.currentValue];
        this.setActiveTab(this.initFileIndex);
      } 
  }
}
