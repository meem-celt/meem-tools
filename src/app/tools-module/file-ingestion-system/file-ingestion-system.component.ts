import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { lastValueFrom } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-file-ingestion-system',
  templateUrl: './file-ingestion-system.component.html',
  styleUrls: ['./file-ingestion-system.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'd-flex bw-color rounded'
  }
})
export class FileIngestionSystemComponent implements OnInit {
  @Input() name;
  acceptedFileFormats = '*';
  files: NgxFileDropEntry[] = [];
  filesArray = [];
  maxFiles = 1;
  totalFiles = 0;
  activeFileIndex = 0;
  metaConfig;
  fileData = [];
  updatedSubmit = false;
  constructor(private utilService: UtilsService,
    private api: ApiService,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private cdr: ChangeDetectorRef) {
  }

  ngOnInit(): void {
    this.getConfig(this.name);
  }

  getConfig(name) {
    this.dataShare.setLoaderState({ loading: true });
    lastValueFrom(this.api.getConfiguration(this.api.toQueryParams({'name': name}))).then(result => {
      if (result && Array.isArray(result) && result[0]?.config ) {
        /*
        // config sample (metaConfig)
          {
            "acceptedFileFormats": ".csv",
            "api": "oms/genericDataIngestion/",
            "errorMessage": "There are issues in the file, please re-upload",
            "formName": "Mark Goals As Smart Store Executed",
            "keys": {
              "download": "data_file",
              "last_modified": "created_date",
              "pk": "id",
              "title": "file_name"
            },
            "requestPayload": {
              "pk_fields": "name",
              "update_executed_status": true
            },
            "successMessage": "The file is successfully processed and goals are marked as pushed on Voiro",
            "templateDownloadURL": "oms/genericDataIngestion/",
            "title": "Mark goals as smart store executed upload",
            "valueMapping": {
              "header_field_map": {
                "PLA Bulk Export": {
                  "Ad Name": "name"
                },
                "Search & Display": {
                  "Title": "name"
                }
              }
            }
          }
        */
        this.metaConfig = result[0]['config'];
        this.acceptedFileFormats = result[0]['config']?.acceptedFileFormats ?? this.acceptedFileFormats;
        this.cdr.detectChanges();
        this.dataShare.setLoaderState({ loading: false });
      }
    }, err => {
      this.dataShare.setLoaderState({ loading: false });
    })
  }


  dropped(files: NgxFileDropEntry[]) {
    this.files = files;
    for (const droppedFile of files) {
      this.totalFiles++;
      if (!droppedFile.fileEntry.isFile) return;
      if (this.acceptedFileFormats != '*' && !this.utilService.isFileAllowed(droppedFile.fileEntry.name, this.acceptedFileFormats.split(','))) {
        this.utilService.setToast('Allowed file types are ' + this.acceptedFileFormats.replace(/,/g, ', '));
        return;
      }
      if (this.maxFiles && this.maxFiles < this.totalFiles) {
        this.totalFiles--;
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
          file['file'] = reader.result;
        }
        this.filesArray.push(file);
      });
    }
  }

  handleError(error) {
    this.utilService.setErrors(error);
    this.utilService.setToast(this.metaConfig.errorMessage ?? "Error while uploading!");
  }

  uploadFile(formData = {}) {
    this.dataShare.setLoaderState({ loading: true });
    const file = this.filesArray[0];
    const fileUploadKey = this.metaConfig?.keys?.download ?? null;
    const titleKey = this.metaConfig?.keys?.title ?? null;
    const uploadAPI = this.metaConfig?.api ?? null;
    this.totalFiles = 0;
    this.filesArray = [];
    let requestPayload = this.metaConfig.requestPayload ?? {};
    requestPayload = formData ? {...requestPayload, ...formData} : {};
    if (fileUploadKey && titleKey && uploadAPI) {
      let form = new FormData();
      let _file = new File([file], file.name);
      form.append(fileUploadKey, _file, file.name);
      form.append(titleKey, file.name);
      if (requestPayload && Object.keys(requestPayload).length > 0) {
        Object.keys(requestPayload).forEach(el => {
          if(this.metaConfig?.valueMapping.hasOwnProperty(el)) {
            const value = this.metaConfig?.valueMapping[el]?.[requestPayload[el]] ?? ''; 
            value ? form.append(el, JSON.stringify(value)) : '';
          } else {
            form.append(el, (requestPayload[el]));
          }
        });
      }
      lastValueFrom(this.api.postFormDataBaseURL(uploadAPI, form)).then(result => {
        if(result.hasOwnProperty('non_field_errors')) {
          this.handleError(result);
        } else {
          this.utilService.setToast(this.metaConfig.successMessage ?? "Successfully Uploaded!");
        }
        this.closeModal();
        this.dataShare.setLoaderState({ loading: false });
      }, (error) => {
        this.handleError(error?.error);
        this.dataShare.setLoaderState({ loading: false });
        this.closeModal();
      });

    } else {
      this.utilService.setToast("Error while uploading!!!")
      console.error("Config error please config admin")
    }
  }

  handleFileUpload() {
    if (this.metaConfig.formName) {
      this.updatedSubmit = true;
    } else {
      this.uploadFile();
    }
  }

  handleFileRemoved(index) {
    this.totalFiles--;
    this.filesArray.splice(index, 1);
  }

  closeModal() {
    this.modalService.hide(12);
  }

  downloadTemplate() {
   const  downloadURL =  this.metaConfig?.templateDownloadURL ?? null;
   if (downloadURL) {
    lastValueFrom(this.api.getFileFromApi(downloadURL)).then(response => {})
    this.api.getFileFromApi(downloadURL).subscribe({ next: response =>{
      const downloadLink = document.createElement('a');
      downloadLink.href = URL.createObjectURL(new Blob([response.body], { type: response.body.type }));
      const fileName = "template";
      downloadLink.download = fileName;
      downloadLink.click();
      this.utilService.setToast("Successfully Downloaded!");
    }, error: error=>{
      this.utilService.setToast("Error while downloading template!");
    }})
   }
  }


  saveProcessedData(event) {
    this.uploadFile(event);
  }

}
