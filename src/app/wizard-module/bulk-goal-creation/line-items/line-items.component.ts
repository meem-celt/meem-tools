import { Component, Input, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FileSystemFileEntry, NgxFileDropEntry } from 'ngx-file-drop';

@Component({
  selector: 'bulk-goal-line-items',
  templateUrl: './line-items.component.html',
  styleUrls: ['./line-items.component.scss']
})
export class LineItemsComponent implements OnChanges {
  @Output() public lineItemSelection = new EventEmitter<boolean>();
  @Input() lineItems: any = [];
  @Input() itemSelected = 0;
  fileDropped = false;

  bulkUploadFile: NgxFileDropEntry[] = [];

  constructor() { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.lineItems && changes.lineItems.currentValue) {
      this.lineItems = changes.lineItems.currentValue;
    }
  }

  selection(index) {
    this.lineItemSelection.emit(index);
  }


  dropped(files: NgxFileDropEntry[]) {
    this.bulkUploadFile = files;
    for (const droppedFile of files) {
      // Is it a file?
      if (droppedFile.fileEntry.isFile) {
        this.fileDropped = true;
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {

          // Here you can access the real file
          console.log(droppedFile.relativePath, file);

          /**
          // You could upload it like this:
          const formData = new FormData()
          formData.append('logo', file, relativePath)

          // Headers
          const headers = new HttpHeaders({
            'security-token': 'mytoken'
          })

          this.http.post('https://mybackend.com/api/upload/sanitize-and-save-logo', formData, { headers: headers, responseType: 'blob' })
          .subscribe(data => {
            // Sanitized logo returned from backend
          })
          **/

        });
      }
    }
  }

}
