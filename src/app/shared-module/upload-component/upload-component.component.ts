import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { NgxFileDropEntry, FileSystemFileEntry, FileSystemDirectoryEntry } from 'ngx-file-drop';

@Component({
  selector: 'app-upload-component',
  templateUrl: './upload-component.component.html',
  styleUrls: ['./upload-component.component.scss']
})
export class UploadComponent implements OnInit {
  public files: NgxFileDropEntry[] = [];
  public filesArray = [];
  public activeIndex = -1;

  // Emitter is called whenever there is a change in the files array.
  @Output() public fileUploaded = new EventEmitter<any>();
  @Output() public currentFileIndex = new EventEmitter<number>();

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

          console.log(file, 'abc');

          this.filesArray.push(file);
          // Increment active index, switch context to new file.
          this.activeIndex = this.activeIndex + 1;
          this.setActiveTab(this.activeIndex);
          this.fileUploaded.emit(file);
        });
      } else {
        // It was a directory (empty directories are added, otherwise only files)
        const fileEntry = droppedFile.fileEntry as FileSystemDirectoryEntry;
        console.log(droppedFile.relativePath, fileEntry);
      }
    }
  }

  removeFile(i) {
    this.filesArray.splice(i, 1);
    this.setActiveTab(i - 1 > 0 ? i - 1 : 0);
  }

  setActiveTab(index) {
    this.activeIndex = index;
    this.currentFileIndex.emit(this.activeIndex);
  }

  ngOnInit(): void {
  }

}
