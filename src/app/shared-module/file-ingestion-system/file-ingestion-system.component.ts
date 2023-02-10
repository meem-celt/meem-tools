import { Component } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-file-ingestion-system',
  templateUrl: './file-ingestion-system.component.html',
  styleUrls: ['./file-ingestion-system.component.scss'],
  host: {
    class: 'd-flex bw-color rounded'
  }
})
export class FileIngestionSystemComponent {
  acceptedFileFormats = '*';
  files: NgxFileDropEntry[] = [];
  filesArray = [];
  maxFiles = 1;
  totalFiles = 0;
  metaConfig = {
    "title": "Supply Demand Allocation Ingestion",
    "templateDownloadURL": "",
    "api": "core/ingestion/",
    "keys": {
      "pk": "id",
      "title": "name",
      "last_modified": "created_date",
      "download": "file"
    },
    historyMeta : {
      "url": "core/lead/?",
      "loaderPosition" : 60,
      "urlParams" : {
        "fields" : "id,name,created_date",
        "depth"  : 0
      },
      "isSearchBar" : true,
      "isSearchUsingURL" : true,
      "title": "History",
      "hoverActions" : [
        {
          "type" : "download",
          "tooltip" : "Download",
          "tooltipPlacement" : "left",
          "class" : "icon2-download ic-16 d-color",
          "download" : {
            "url": "core/report?",
            "urlParams" : {'fields' : 'id,name,report_file'},
            "lookUpParam" : "id",
            "lookUpKeyInDownloadData" : "report_file",
            "success" : "Report download Success",
            "error" : "Report download failed"
          }
        }
      ],
      'height': 350,
      // "firstSection": {
      //   "type": "logo",
      //   "class": "ic-24 w-color px-2",
      //   "logo": "lineItem"
      // },
      "middleSection": {
        "mainHeader": {
          "key": "name",
          "class": "sbh-14 d-color",
          "width": 200
        },
        // "subHeader": {
        //   class: "sbh-10 d-color ",
        //   "keysArr": [
        //     {
        //       "key": "key1",
        //       "class": ""
        //     },
        //     {
        //       "key": "key2",
        //       "class": ""
        //     },
        //     {
        //       "key": "key3",
        //       "class": ""
        //     }
        //   ]
        // }
      },
      "lastSection": {
        "mainHeader": {
          "key": "created_date",
          "class": "t-10 d-color"
        },
        // "subHeader": {
        //   "key": "last_modified",
        //   "class": "t-10 manatee-color"
        // }
      }
    }
  };
  fileData = [];
  constructor(private utilService: UtilsService,
    private modalService: BsModalService) {
  }


  dropped(files: NgxFileDropEntry[]) {
    console.log(files);
    this.files = files;
    for (const droppedFile of files) {
      this.totalFiles++;
      if (!droppedFile.fileEntry.isFile) return;
      if (this.acceptedFileFormats != '*' && !this.utilService.isFileAllowed(droppedFile.fileEntry.name, this.acceptedFileFormats.split(','))) {
        this.utilService.setToast('Allowed file types are ' + this.acceptedFileFormats.replace(/,/g, ', '));
        return;
      }
      if (this.maxFiles && this.maxFiles < this.totalFiles) {
        this.utilService.setToast('Maximum number of files allowed is ' + this.maxFiles);
        return;
      }
      const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
      fileEntry.file((file: File) => {
        // if (this.maxUploadSize && this.maxUploadSize < file.size) {
        //   this.utilService.setToast(`File size is greater than the limit of ${this.fileSizePipe.transform(this.maxUploadSize)}`);
        //   return;
        // }
        const reader = new FileReader();
        reader.readAsDataURL(file);

        reader.onloadend = () => {
          file['url'] = reader.result;
        }

        this.filesArray.push(file);
      });
    }
  }

  closeModal() {
    this.modalService.hide(12);
  }

  downloadTemplate() {
    
  }

}
