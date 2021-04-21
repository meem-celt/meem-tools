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
  @Output() public valueUpdate = new EventEmitter<boolean>();

  @Input() lineItems: any = [];
  @Input() itemSelected = 0;
  @Input() lead;
  @Input() bulkOperationType;
  fileDropped = false;
  bulkNode = 'goals';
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
    this.valueUpdate.emit(false);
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
          const formData = new FormData()
          formData.append('bulkUploadTemplate', file);
          formData.append('lead', data['lead']['id']);
          formData.append('leadType', data['leadType']['id']);

          this.api.uploadBulkPreviewExcel(this.bulkOperationType, formData).subscribe(result => {
            if (result && result.hasOwnProperty('raw') && result.hasOwnProperty('processed')) {
              const bulk_data = result['raw'];
              const bulk_processedData = result['processed'];
              if (bulk_data.hasOwnProperty('lineItems') && bulk_processedData.hasOwnProperty('lineItems')) {
                let raw_lineItems = bulk_data['lineItems'];
                let processed_lineItems = bulk_processedData['lineItems'];
                if (data.hasOwnProperty('lineItems') && processedData.hasOwnProperty('lineItems')) {
                  raw_lineItems.forEach(lineItems => {
                    const index = data['lineItems'].findIndex(el => el.id === lineItems.id);
                    if (index >= 0) {
                      if (lineItems.hasOwnProperty(this.bulkNode) && data['lineItems'][index].hasOwnProperty(this.bulkNode)) {
                        lineItems[this.bulkNode] = lineItems[this.bulkNode].concat(data['lineItems'][index][this.bulkNode]);
                      } else if (data[index].hasOwnProperty(this.bulkNode)) {
                        Object.assign(lineItems, {[this.bulkNode]: data['lineItems'][index][this.bulkNode]});
                      }
                    }
                  });
                  processed_lineItems.forEach(lineItems => {
                    const index = processedData['lineItems'].findIndex(el => el.id === lineItems.id);
                    if (index >= 0) {
                      if (lineItems.hasOwnProperty(this.bulkNode) && processedData['lineItems'][index].hasOwnProperty(this.bulkNode)) {
                        lineItems[this.bulkNode] = lineItems[this.bulkNode].concat(processedData['lineItems'][index][this.bulkNode]);
                      } else if (processedData['lineItems'][index].hasOwnProperty(this.bulkNode)) {
                        Object.assign(lineItems, {[this.bulkNode]: processedData['lineItems'][index][this.bulkNode]});
                      }
                    }
                  });
                }
                sessionStorage.setItem("wizard", JSON.stringify(Object.assign(data, { 'lineItems': raw_lineItems })));
                sessionStorage.setItem("wizardProcessed", JSON.stringify(Object.assign(processedData, { 'lineItems': processed_lineItems })));
                this.fileUploaded.emit(true);
              }
            }
          });
        });
      }
    }
  }

}
