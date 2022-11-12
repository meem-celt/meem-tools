import { Component, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { BsModalService } from 'ngx-bootstrap/modal';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { FileSizePipe } from 'src/app/_pipes/file-size/file-size.pipe';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'creatives-new-modal',
  templateUrl: './creatives-new-modal.component.html',
  styleUrls: ['./creatives-new-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreativesNewModalComponent {
  // adData: any;
  adData = {
    type: {
      name: 'Image'
    }
  };
  acceptFileTypes = '*';
  sizes: any[] = [];
  adSubmitData = {};
  creativeSubmitData: any[] = [];
  creativeSubmitProcessedData: any[] = [];
  isExternalUrl: boolean;
  isOverrideMacro: boolean;
  isUrlClick = {};

  constructor(
    private service: ApiService,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private utilService: UtilsService, 
    private fileSizePipe: FileSizePipe,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    // this.service.getAdDetails(this.utilService.getIdFromRoute()).subscribe(result => {
      // this.adData = result;
      if (this.adData.type.name == 'Image') {
        this.acceptFileTypes = '.jpg,.jpeg,.png,.gif';
        this.sizes = [{
          name: 'Interstitial Portrait',
          height: 320,
          width: 480,
          size: 103424
        },{
          name: 'Interstitial Portrait',
          height: 768,
          width: 1024,
          size: 103424
        },{
          name: 'Interstitial Landscape',
          height: 480,
          width: 320,
          size: 103424
        },{
          name: 'Interstitial Landscape',
          height: 1024,
          width: 768,
          size: 103424
        },{
          name: 'Banner',
          height: 350,
          width: 50,
          size: 103424
        },{
          name: 'Banner',
          height: 728,
          width: 90,
          size: 103424
        },{
          name: 'Billboards',
          height: 300,
          width: 250,
          size: 103424
        }];
      } else if (this.adData.type.name == 'Video / Audio') {
        this.acceptFileTypes = '.mp4';
        this.sizes = [{
          name: 'Standard Definition',
          size: 103424
        },{
          name: 'High Definition',
          size: 103424
        }];
      } else if (this.adData.type.name == 'Rich Media (HTML)') {
        this.acceptFileTypes = '.html';
        this.sizes = [{
          name: 'Interstitial Portrait',
          size: 103424
        },{
          name: 'Interstitial Portrait',
          size: 103424
        },{
          name: 'Interstitial Landscape',
          size: 103424
        },{
          name: 'Interstitial Landscape',
          size: 103424
        },{
          name: 'Banner',
          size: 103424
        },{
          name: 'Banner',
          size: 103424
        },{
          name: 'Billboards',
          size: 103424
        }];
      } else {
        // add native logic once akhil completes
      }
      this.creativeSubmitData = [...this.sizes.map(el => { return {} })];
      setTimeout(() => {
        this.dataShare.setLoaderState({ loading: false });
      }, 500);
    // });
  }

  closeModal() {
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Discard",
      message: "Are you sure you want to discard changes?",
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => {
            this.dataShare.closeDialogBox();
          }
        }, {
          text: "Discard",
          class: "btn btn-primary sbh-14 btn-lg",
          onClick: () => {
            this.ngOnDestroy();
          }
        }
      ]
    });
  }

  bulkUpload(event: any) {
    
  }

  dropped(files: NgxFileDropEntry[], index: number) {
    let droppedFile = files[0];
    if (!droppedFile?.fileEntry?.isFile) {
      this.utilService.setToast('Please upload a valid file', 'error');
      return;
    }
    if (!this.utilService.isFileAllowed(droppedFile.fileEntry.name, this.acceptFileTypes.split(','))) {
      this.utilService.setToast('Allowed file types are ' + this.acceptFileTypes.replace(/,/g, ', '), 'error');
      return;
    }
    const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
    fileEntry.file((file: File) => {
      if (this.sizes[index]['size'] && file.size > this.sizes[index]['size']) {
        this.utilService.setToast(`File cannot be uploaded as the file size is greater than the limit of ${this.fileSizePipe.transform(this.sizes[index]['size'])}`, 'error');
        return;
      }
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event: any) => {
        if (this.adData.type.name == 'Image') {
          let image = new Image();
          image.src = event.target.result;
          image.onload = (imageFile: any) => {
            if (this.sizes[index]['height'] != imageFile.currentTarget['height'] || this.sizes[index]['width'] != imageFile.currentTarget['width']) {
              this.utilService.setToast(`File cannot be uploaded as the dimension is not ${this.sizes[index]['height'] + ' x ' + this.sizes[index]['width']}`, 'error');
              // return;
            }
          };
        }
        this.creativeSubmitData[index]['file'] = event.target.result;
        this.cdr.detectChanges();
      }
    });
  }

  clearFile(index: number) {
    delete this.creativeSubmitData[index]['file'];
  }

  listener(formGroup: UntypedFormGroup) {
    formGroup.controls['via'].valueChanges.subscribe(result => {
      this.isExternalUrl = result != 'File Upload';
    });
    formGroup.controls['overrideMacro'].valueChanges.subscribe(result => {
      this.isOverrideMacro = result;
    });
  }

  adFormSubmit(data: any) {
    this.adSubmitData = this.utilService.setSubmitData(this.adSubmitData, data);
  }

  creativeFormSubmit(data: any, index: number, processed = false) {
    if (processed) {
      this.creativeSubmitProcessedData[index] = this.utilService.setSubmitData(this.creativeSubmitProcessedData[index], data);
    } else {
      this.creativeSubmitData[index] = this.utilService.setSubmitData(this.creativeSubmitData[index], data);
    }
  }

  submit() {

  }

  ngOnDestroy(): void {
    this.modalService.hide(12);
    this.dataShare.closeDialogBox();
  }
}
