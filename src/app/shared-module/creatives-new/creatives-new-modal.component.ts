import { Component, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { BsModalService } from 'ngx-bootstrap/modal';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { forkJoin, Observable, pairwise } from 'rxjs';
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
  acceptFileTypes = '*';
  sizes: any[] = [];
  adData: any;
  adSubmitData = {};
  adSubmitProcessedData = {};
  creativeData: any[] = [];
  creativeSubmitData: any[] = [];
  isExternalUrl: boolean;
  isOverrideMacro: boolean;
  isUrlClick = {};
  submitTrigger = 0;
  modalLoaded = false;
  apiResponse: any;
  firstViaChange = true;

  constructor(
    private service: ApiService,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private utilService: UtilsService, 
    private fileSizePipe: FileSizePipe,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.dataShare.setLoaderState({ loading: true });
    this.service.getAdDetails(this.utilService.getIdFromRoute(), '/?depth=2&fields=id,customFields,creatives,type,ad_template,vmax_via').subscribe(adResult => {
      this.adData = adResult;
      delete this.adData['creatives'];
      this.adSubmitData = { ...this.adData };
      let apiArray: Array<Observable<any>> = [];
      apiArray.push(this.service.getBaseURL('adservers/vmax_creative/?depth=1&oms_ad=' + this.adData.id));
      apiArray.push(this.service.getBaseURL('adservers/vmaxAdDimension/?depth=1&fields=file_type&ad_type=' + this.adData.type.id));
      apiArray.push(this.service.getComponentConfig('VMaxCreative'));
      forkJoin(apiArray).subscribe(result => {
        this.apiResponse = result;
        this.setInitialData();
        this.dataShare.setLoaderState({ loading: false });
        this.modalLoaded = true;
        this.cdr.detectChanges();
      });
    });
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
            this.creativeSubmitData[index]['height'] = imageFile.currentTarget['height'];
            this.creativeSubmitData[index]['width'] = imageFile.currentTarget['width'];
          };
        }
        file['file'] = reader.result;
        this.creativeSubmitData[index]['file'] = file;
        this.creativeSubmitData[index]['name'] = file.name;
        this.creativeSubmitData[index]['fileSize'] = file.size;
        this.cdr.detectChanges();
      }
    });
  }

  closeWrapper(index: number) {
    if (this.isUrlClick[index]) {
      this.submitTrigger++;
      setTimeout(() => {
        this.isUrlClick[index] = !this.isUrlClick[index];
        this.cdr.detectChanges();
      }, 500);
    } else {
      if (this.creativeSubmitData[index]['file']) {
        delete this.creativeSubmitData[index]['file'];
      } else {
        delete this.creativeData[index]['file'];
      }
    }
  }

  listener(formGroup: UntypedFormGroup) {
    if (formGroup.controls?.['vmax_via']) {
      formGroup.controls['vmax_via'].valueChanges.pipe(pairwise()).subscribe(([previousValue, currentValue]) => {
        this.isExternalUrl = currentValue?.name != 'File Upload';
        if (!this.firstViaChange && previousValue != currentValue) {
          this.setInitialData(true);
        } else {
          this.firstViaChange = false;
        }
      });
    }
    if (formGroup.controls?.['overrideMacro']) {
      formGroup.controls['overrideMacro'].valueChanges.subscribe(result => {
        this.isOverrideMacro = result;
      });
    }
  }

  setInitialData(via = false) {
    let size = this.apiResponse[2][0]['config'][this.adData.type.name];
    if (!size.hasOwnProperty('data')) {
      if (size[this.adData?.via?.name ? this.adData?.via?.name : 'Video']) {
        size = size[this.adData?.via?.name ? this.adData?.via?.name : 'Video'];
      } else if (size[this.adData?.ad_template?.name]) {
        size = size[this.adData?.ad_template?.name];
      }
    }
    let vmaxAdDimension = this.apiResponse[1]['results'][0]['file_type'];
    this.sizes = size['data'] ? size['data'] : [];
    this.acceptFileTypes = size['acceptFileTypes'];
    this.creativeData = [...this.sizes.map(el => {
      let existing = via ? null : this.apiResponse[0]['results'].find((exist: any) => exist.file_type.name == el.name);
      return existing ? existing : {
        oms_ad: this.adData.id,
        file_type: vmaxAdDimension.find((dimension: any) => dimension.name == el.name).id
      };
    })];
    this.creativeSubmitData = [...this.creativeData.map(el => { return {} })];
  }

  adFormSubmit(data: any, processed = false) {
    let variable = processed ? 'adSubmitProcessedData' : 'adSubmitData';
    this[variable] = this.utilService.setSubmitData(this[variable], data);
  }

  creativeFormSubmit(data: any, index: number, processed = false) {
    let variable = processed ? 'creativeSubmitData' : 'creativeData';
    this[variable][index] = this.utilService.setSubmitData(this[variable][index], data);
  }

  submit() {
    this.submitTrigger++;
    this.dataShare.setLoaderState({ loading: true });
    setTimeout(() => {
      let apiArray: Array<Observable<any>> = [];
      apiArray.push(this.service.patchBaseURL('core/ad/', this.adData.id, this.adSubmitProcessedData));
      this.creativeData.forEach((creative: any, index: number) => {
        if (!Object.keys(this.creativeSubmitData[index]).length) {
          return;
        }
        let form = new FormData();
        Object.keys(this.creativeSubmitData[index]).forEach(key => {
          let value = this.creativeSubmitData[index][key];
          if (typeof value == 'object' && value) {
            value = JSON.stringify(value);
          }
          form.append(key, value);
        });
        if (creative.id) {
          apiArray.push(this.service.patchFormDataBaseURL('adservers/vmax_creative/', creative.id, form));
        } else {
          form.append('oms_ad', this.creativeData[index]?.oms_ad?.id ? this.creativeData[index]?.oms_ad?.id : this.creativeData[index]?.oms_ad);
          form.append('file_type', this.creativeData[index]?.file_type?.id ? this.creativeData[index]?.file_type?.id : this.creativeData[index]?.file_type);
          apiArray.push(this.service.postFormDataBaseURL('adservers/vmax_creative/', form));
        }
      });
      forkJoin(apiArray).subscribe(result => {
        this.dataShare.setLoaderState({ loading: false });
        this.utilService.setToast('Creatives updated successfully', 'success');
      });
    }, 500);
  }

  ngOnDestroy(): void {
    this.modalService.hide(12);
    this.dataShare.closeDialogBox();
  }
}
