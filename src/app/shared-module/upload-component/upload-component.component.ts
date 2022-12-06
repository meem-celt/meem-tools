import { Component, OnChanges, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { NgxFileDropEntry, FileSystemFileEntry } from 'ngx-file-drop';
import { ApiService } from 'src/app/_services/api.service';
import { FileSizePipe } from 'src/app/_pipes/file-size/file-size.pipe';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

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
  @Input() fileFormats: string;
  @Input() uploadSize: number;
  files: NgxFileDropEntry[] = [];
  filesArray = [];
  activeIndex = -1;
  acceptedFileFormats = '*';
  maxUploadSize: number;

  constructor(private preferences: PrefrencesService, 
    private utilService: UtilsService, 
    private service: ApiService, 
    private fileSizePipe: FileSizePipe,
    private dataShare: DataShareService) { 
    this.preferences.getPreferences().subscribe(preferences => {
      if (preferences) {
        const fileExtensionsAllowedForUpload = preferences[preferences.findIndex(x => x['name'] === "file_extensions_allowed_for_upload")]['value'];
        if (fileExtensionsAllowedForUpload?.global_extensions?.length) {
          this.acceptedFileFormats = '.';
          fileExtensionsAllowedForUpload['global_extensions'].forEach((extension: string) => {
            this.acceptedFileFormats += extension + ',.';
          });
          this.acceptedFileFormats = this.acceptedFileFormats.slice(0, -2);
        }
        if (fileExtensionsAllowedForUpload?.maxUploadSize) {
          this.maxUploadSize = fileExtensionsAllowedForUpload.maxUploadSize;
        }
      }
    });
  }

  ngOnChanges(changes) {
    if (changes && changes.inputFilesArray && changes.inputFilesArray.currentValue !== undefined) {
      this.filesArray = [...changes.inputFilesArray.currentValue];
      this.setActiveTab(this.initFileIndex);
    }
    if (changes?.fileFormats?.currentValue) {
      this.acceptedFileFormats = changes.fileFormats.currentValue;
    }
    if (changes?.uploadSize?.currentValue) {
      this.maxUploadSize = changes.uploadSize.currentValue;
    }
  }

  dropped(files: NgxFileDropEntry[]) {
    this.files = files;
    for (const droppedFile of files) {
      if (droppedFile.fileEntry.isFile && (this.acceptedFileFormats == '*' || this.utilService.isFileAllowed(droppedFile.fileEntry.name, this.acceptedFileFormats.split(',')))) {
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {
          if (!this.maxUploadSize || this.maxUploadSize > file.size) {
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
          } else {
            this.utilService.setToast(`File size is greater than the limit of ${this.fileSizePipe.transform(this.maxUploadSize)}`, 'error');
          }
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
        this.dataShare.setPageReload(true);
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

  deleteFileInEditMode(id: number, index: number) {
    if (id == -1) {
      this.removeFile(index);
    } else {
      this.deleteFile.emit(id);
    }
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
}
