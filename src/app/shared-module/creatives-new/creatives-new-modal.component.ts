import { Component, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { BsModalService } from 'ngx-bootstrap/modal';
import { NgxFileDropEntry } from 'ngx-file-drop';
import { forkJoin, Observable } from 'rxjs';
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
  creativeData: any[] = [];
  creativeSubmitData: any[] = [];
  isExternalUrl: boolean;
  isOverrideMacro: boolean;
  isUrlClick = {};
  submitTrigger = 0;
  modalLoaded = false;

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
    this.service.getAdDetails(this.utilService.getIdFromRoute(), '/?depth=2&fields=id,customFields,type,creatives,ad_template').subscribe(adResult => {
      this.adData = adResult;
      delete this.adData['creatives'];
      let apiArray: Array<Observable<any>> = [];
      apiArray.push(this.service.getComponentConfig('VMaxCreative'));
      apiArray.push(this.service.getBaseURL('/adservers/vmaxAdDimension/?ad_type=' + this.adData.type.id));
      forkJoin(apiArray).subscribe(result => {
        this.sizes = result[0][this.adData.type.name];
        let vmaxAdDimension = result[1]['results'][0];
        this.acceptFileTypes = '.mp4';
        this.creativeSubmitData = [...this.sizes.map(el => { 
          return { 
            oms_ad: this.adData.id, 
            file_type: vmaxAdDimension.find((dimension: any) => dimension.name == el.name).id 
          };
        })];
        this.dataShare.setLoaderState({ loading: false });
        this.modalLoaded = true;
      });
      // if (this.adData.type.name == 'Video / Audio') {
      //   this.acceptFileTypes = '.mp4';
      //   this.sizes = [{
      //     name: 'Standard Definition',
      //     size: 103424
      //   },{
      //     name: 'High Definition',
      //     size: 103424
      //   }];
      // } else {
      //   // add native logic once akhil completes
      // }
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
      this.isExternalUrl = result?.name != 'File Upload';
    });
    formGroup.controls['overrideMacro'].valueChanges.subscribe(result => {
      this.isOverrideMacro = result;
    });
  }

  adFormSubmit(data: any) {
    this.adSubmitData = this.utilService.setSubmitData(this.adSubmitData, data);
  }

  creativeFormSubmit(data: any, index: number, processed = false) {
    let variable = processed ? 'creativeSubmitData' : 'creativeSubmitData';
    this[variable][index] = this.utilService.setSubmitData(this[variable][index], data);
  }

  submit() {
    this.dataShare.setLoaderState({ loading: true });
    let apiArray: Array<Observable<any>> = [];
    apiArray.push(this.service.patchBaseURL('/core/ad/', this.adData.id, this.adSubmitData));
    this.creativeData.forEach((creative: any, index: number) => {
      let form = new FormData();
      Object.keys(this.creativeSubmitData[index]).forEach(key => {
        form.append(key, this.creativeSubmitData[index][key]);
      });
      if (creative.id) {
        apiArray.push(this.service.patchFormDataBaseURL('/adservers/vmax_creative/', creative.id, form));
      } else {
        apiArray.push(this.service.postFormDataBaseURL('/adservers/vmax_creative/', form));
      }
    });
    forkJoin(apiArray).subscribe(result => {
      this.dataShare.setLoaderState({ loading: false });
      this.utilService.setToast('Creatives updated successfully', 'success');
    });
  }

  ngOnDestroy(): void {
    this.modalService.hide(12);
    this.dataShare.closeDialogBox();
  }
}
