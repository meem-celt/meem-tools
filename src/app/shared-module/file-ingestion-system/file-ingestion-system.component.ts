import { Component, Input, OnInit } from '@angular/core';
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
  constructor(private utilService: UtilsService,
    private api: ApiService,
    private dataShare: DataShareService,
    private modalService: BsModalService) {
  }

  ngOnInit(): void {
    this.getConfig(this.name);
  }

  getConfig(name) {
    lastValueFrom(this.api.getConfiguration(this.api.toQueryParams({'name': name}))).then(result => {
      if (result && Array.isArray(result) ) {
        this.metaConfig = result[0]['config'];
      }
    })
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
          file['file'] = reader.result;
        }
        this.filesArray.push(file);
      });
    }
  }

  handleFileUpload() {
    this.dataShare.setLoaderState({ loading: true });
    const file = this.filesArray[0];
    const fileUploadKey = this.metaConfig?.keys?.download ?? null;
    const titleKey = this.metaConfig?.keys?.title ?? null;
    const uploadAPI = this.metaConfig?.api ?? null;
    this.totalFiles = 0;
    this.filesArray = [];
    if (fileUploadKey && titleKey && uploadAPI) {
      let form = new FormData();
      let _file = new File([file], file.name);
      form.append(fileUploadKey, _file, file.name);
      form.append(titleKey, file.name);
      lastValueFrom(this.api.postFormDataBaseURL(uploadAPI, form)).then(result => {
        this.utilService.setToast("Successfully Uploaded!");
        this.closeModal();
        this.dataShare.setLoaderState({ loading: false });
      }, (error) => {
        this.utilService.setErrors(error?.error);
        this.utilService.setToast("Error while uploading!")
        this.dataShare.setLoaderState({ loading: false });
        this.closeModal();
      });

    } else {
      this.utilService.setToast("Error while uploading!!!")
      console.error("Config error please config admin")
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
      // const contentDisposition = response.headers.get('content-disposition');
      const fileName = "template"; //contentDisposition.split(';')[1].split('filename')[1].split('=')[1].trim();
      downloadLink.download = fileName;
      downloadLink.click();
      this.utilService.setToast("Successfully Downloaded!");
    }, error: error=>{
      console.log(error);
      this.utilService.setToast("Error while downlading template!");
    }})
   }
  }

}
