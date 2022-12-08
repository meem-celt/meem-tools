import { Component, Input, OnChanges, SimpleChanges, Output, EventEmitter, OnDestroy } from '@angular/core';
import { FileSystemFileEntry, NgxFileDropEntry } from 'ngx-file-drop';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'bulk-goal-line-items',
  templateUrl: './line-items.component.html',
  styleUrls: ['./line-items.component.scss']
})
export class LineItemsComponent implements OnChanges, OnDestroy {
  @Output() lineItemSelection = new EventEmitter<boolean>();
  @Output() fileUploaded = new EventEmitter<boolean>();
  @Output() valueUpdate = new EventEmitter<boolean>();
  @Input() lineItems: any = [];
  @Input() itemSelected = 0;
  @Input() lead: any;
  @Input() bulkOperationType: any;
  fileDropped = false;
  bulkNode = 'goals';
  bulkUploadFile: NgxFileDropEntry[] = [];
  revenueTypes: [];
  isbulkUploadFile = false;

  constructor(private api: ApiService, private utilsService: UtilsService) {
    this.dealType();
    this.isbulkUploadFile = this.utilsService.isPageComponentActions('isFileUploadEnabled');
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.lineItems && changes.lineItems.currentValue) {
      this.lineItems = changes.lineItems.currentValue;
      if (this.lineItems.length > 0) {
        sessionStorage.setItem('lineItem', this.lineItems[this.itemSelected]['id']);
      }
    }
  }

  selection(index) {
    this.lineItemSelection.emit(index);
  }

  dealType() {
    this.api.getDealType().subscribe(result => {
      if("results" in result){
        this.revenueTypes = result["results"];
      }
    });
  }

  dropped(files: NgxFileDropEntry[]) {
    this.valueUpdate.emit(false);
    const data = JSON.parse(sessionStorage.getItem("wizard"));
    const processedData = JSON.parse(sessionStorage.getItem("wizardProcessed"));

    this.bulkUploadFile = files;
    for (const droppedFile of files) {
      // Is it a file?
      if (droppedFile.fileEntry.isFile && this.utilsService.isFileAllowed(droppedFile.fileEntry.name, ['.csv', '.xls'])) {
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

  downloadTemplate() {
    const data = JSON.parse(sessionStorage.getItem("wizard"));
    if (data.hasOwnProperty('lead') && data['lead'].hasOwnProperty("id")) {
      const params = {
        'trafficker': data['trafficker']['id']
      }
      const url = data['lead']['id'].toString().concat("/download_bulk_upload_template");
      this.api.getBulkOperationTemplate(data['lead']['id'].toString(), params).subscribe(result => {
        this.downloadFile(result);
      });
    }
  }

  downloadFile(data: any) {
    var newBlob = new Blob([data]);
    const navigator = (window.navigator as any);
    if (navigator && navigator.msSaveOrOpenBlob) {
      navigator.msSaveOrOpenBlob(newBlob);
      return;
    }

    // For other browsers: 
    // Create a link pointing to the ObjectURL containing the blob.
    const downloadData = window.URL.createObjectURL(newBlob);

    var link = document.createElement('a');
    link.href = downloadData;
    link.download = "bulkUploadTemplate.xlsx";// `${value.file_name}.${value.format}`;
    // this is necessary as link.click() does not work on the latest firefox
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

    setTimeout(function () {
      // For Firefox it is necessary to delay revoking the ObjectURL
      window.URL.revokeObjectURL(data);
      link.remove();
    }, 100)
  }

  ngOnDestroy(): void {
    sessionStorage.removeItem('lineItem');
    sessionStorage.removeItem('fixedValue');
  }
}
