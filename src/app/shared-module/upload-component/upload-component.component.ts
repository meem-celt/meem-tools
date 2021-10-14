import { Component, OnChanges, Input, Output, EventEmitter } from '@angular/core';
import { NgxFileDropEntry, FileSystemFileEntry, FileSystemDirectoryEntry } from 'ngx-file-drop';

@Component({
  selector: 'app-upload-component',
  templateUrl: './upload-component.component.html',
  styleUrls: ['./upload-component.component.scss']
})
export class UploadComponent implements OnChanges {
  public files: NgxFileDropEntry[] = [];
  public filesArray = [];
  public activeIndex = -1;

  @Input() editMode: boolean; 
  @Input() form: any;
  @Input() initFileIndex: number;
  @Input() inputFilesArray: any;
  @Input() activeFormIndex: number;
  @Input() copiedFiles;

  // Emitter is called whenever there is a change in the files array.
  @Output() public fileUploaded = new EventEmitter<any>();
  @Output() public currentFileIndex = new EventEmitter<number>();
  @Output() public fileRemoved = new EventEmitter<number>();
  @Output() public deleteFile = new EventEmitter<number>();

  constructor() { }

  dropped(files: NgxFileDropEntry[]) {
    this.files = files;
    for (const droppedFile of files) {
      if (droppedFile.fileEntry.isFile) {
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
        // It was a directory (empty directories are added, otherwise only files)
        const fileEntry = droppedFile.fileEntry as FileSystemDirectoryEntry;
      }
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
