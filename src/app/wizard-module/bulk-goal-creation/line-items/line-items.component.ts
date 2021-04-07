import { Component, Input, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { FileSystemFileEntry, NgxFileDropEntry } from 'ngx-file-drop';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'bulk-goal-line-items',
  templateUrl: './line-items.component.html',
  styleUrls: ['./line-items.component.scss']
})
export class LineItemsComponent implements OnChanges {
  @Output() public lineItemSelection = new EventEmitter<boolean>();
  @Output() public fileUploaded = new EventEmitter<boolean>();
  @Input() lineItems: any = [];
  @Input() itemSelected = 0;
  @Input() lead;
  fileDropped = false;

  bulkUploadFile: NgxFileDropEntry[] = [];

  constructor(private api: ApiService) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.lineItems && changes.lineItems.currentValue) {
      this.lineItems = changes.lineItems.currentValue;
    }
  }

  selection(index) {
    this.lineItemSelection.emit(index);
  }


  dropped(files: NgxFileDropEntry[]) {
    const data = JSON.parse(sessionStorage.getItem("wizard"));
    const processedData = JSON.parse(sessionStorage.getItem("wizardProcessed"));

    this.bulkUploadFile = files;
    for (const droppedFile of files) {
      // Is it a file?
      if (droppedFile.fileEntry.isFile) {
        this.fileDropped = true;
        const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
        fileEntry.file((file: File) => {

          // Here you can access the real file
          console.log(droppedFile.relativePath, file);
          const formData = new FormData()
          formData.append('bulkUploadTemplate', file);

          this.api.uploadBulkGoalExcel(formData).subscribe(result => {
            if (result && result.hasOwnProperty('raw') && result.hasOwnProperty('processed')) {
              const bulk_data = result['raw'];
              const bulk_processedData = result['processed'];
              if (bulk_data.hasOwnProperty('lineItems') && bulk_processedData.hasOwnProperty('lineItems'))
              sessionStorage.setItem("wizard", JSON.stringify(Object.assign(data, {'lineItems': bulk_data['lineItems']})));
              sessionStorage.setItem("wizardProcessed", JSON.stringify(Object.assign(processedData, {'lineItems': bulk_data['lineItems']})));
              this.fileUploaded.emit(true);
            }
          });
        });
      }
    }
  }

}
