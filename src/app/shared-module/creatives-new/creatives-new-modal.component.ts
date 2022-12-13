import { Component, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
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
  vaidations: any = {};
  adForm: UntypedFormGroup;
  vastValid: boolean;
  extension: string;

  constructor(
    private service: ApiService,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private utilService: UtilsService, 
    private fileSizePipe: FileSizePipe,
    private cdr: ChangeDetectorRef,
    private domSanitizer: DomSanitizer
  ) { }

  ngOnInit(): void {
    this.dataShare.setLoaderState({ loading: true });
    this.service.getAdDetails(this.utilService.getIdFromRoute(), '/?depth=2&fields=id,customFields,type,ad_template,vmax_via,vast_xml_url').subscribe(adResult => {
      this.adData = adResult;
      this.adSubmitData = { ...this.adData };
      this.isExternalUrl = this.adSubmitData?.['vmax_via']?.name === 'External URL';
      let apiArray: Array<Observable<any>> = [];
      apiArray.push(this.service.getBaseURL('adservers/vmax_creative/?depth=1&oms_ad=' + this.adData.id));
      apiArray.push(this.service.getBaseURL('adservers/vmaxAdDimension/?depth=1&fields=file_type&ad_type=' + this.adData.type.id + (this.adData?.ad_template ? ('&ad_template=' + this.adData.ad_template.id) : '')));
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
      icon: 'icon2-warning',
      title: 'Discard',
      message: 'Are you sure you want to discard changes?',
      actions: [
        {
          text: 'Cancel',
          class: 'btn btn-light btn-lg sbh-14 d-color mr-2',
          onClick: () => {
            this.dataShare.closeDialogBox();
          }
        }, {
          text: 'Discard',
          class: 'btn btn-primary sbh-14 btn-lg',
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
    if (this.adSubmitData?.['type']?.name == 'Rich Media (HTML)') {
      let currentSize = this.sizes[index];
      let otherIndex = this.sizes.findIndex(el => el.displayName == currentSize.displayName && el.name != currentSize.name);
      if (this.creativeData[otherIndex]['file'] || this.creativeSubmitData[otherIndex]['file']) {
        this.utilService.setToast('Only one file allowed for ' + currentSize.displayName, 'error');
        return;
      }
    }
    let droppedFile = files[0];
    if (!droppedFile?.fileEntry?.isFile) {
      this.utilService.setToast('Please upload a valid file', 'error');
      return;
    }
    if (!this.utilService.isFileAllowed(droppedFile.fileEntry.name, this.acceptFileTypes.split(','))) {
      this.utilService.setToast('Allowed file types are ' + this.acceptFileTypes.replace(/,/g, ', '), 'error');
      return;
    }
    
    const regex = /(?:\.([^.]+))?$/;
    const extension = regex.exec(droppedFile.fileEntry.name);

    if (this.extension) {
      if (this.extension != extension[0]) {
        this.utilService.setToast('All files should be of same file type. Allowed file types are ' + this.acceptFileTypes.replace(/,/g, ', '), 'error');
        return;
      }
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
        file['file'] = reader.result;
        if (['Image','Native'].includes(this.adSubmitData?.['type']?.name)) {
          let image = new Image();
          image.src = event.target.result;
          image.onload = (imageFile: any) => {
            if ((this.sizes[index]['width'] && this.sizes[index]['height']) && (this.sizes[index]['width'] != imageFile.currentTarget['width'] || this.sizes[index]['height'] != imageFile.currentTarget['height'])) {
              this.utilService.setToast(`File cannot be uploaded as the dimension is not ${this.sizes[index]['width'] + ' x ' + this.sizes[index]['height']}`, 'error');
              return;
            }
            let gcd = this.gcd(imageFile.currentTarget['width'], imageFile.currentTarget['height']);
            let aspectRatio = (imageFile.currentTarget['width'] / gcd) + ':' + (imageFile.currentTarget['height'] / gcd);
            this.creativeSubmitData[index]['aspectRatio'] = aspectRatio;
            this.creativeSubmitData[index]['file'] = file;
            this.creativeSubmitData[index]['name'] = file.name;
            this.creativeSubmitData[index]['fileSize'] = file.size;
            if (!this.extension) {
              this.extension = extension[0];
            }
            this.cdr.detectChanges();
          };
        } else if (this.adSubmitData?.['vmax_via']?.name == 'Video') {
          let video = document.createElement('video');
          video.src = event.target.result;
          video.onloadedmetadata = (videoFile: any) => {
            if (this.sizes[index]['duration'] && this.sizes[index]['duration'] < videoFile.currentTarget['duration']) {
              this.utilService.setToast(`File cannot be uploaded as the duration is greater than the limit of ${this.sizes[index]['duration']} secs`, 'error');
              return;
            }
            let gcd = this.gcd(videoFile.currentTarget['videoWidth'], videoFile.currentTarget['videoHeight']);
            let aspectRatio = (videoFile.currentTarget['videoWidth'] / gcd) + ':' + (videoFile.currentTarget['videoHeight'] / gcd);
            if (this.sizes[index]['aspectRatio'] && !this.sizes[index]['aspectRatio'].includes(aspectRatio)) {
              this.utilService.setToast(`File cannot be uploaded as the aspect ratio is ${aspectRatio}. Allowed aspect ratios are: ${this.sizes[index]['aspectRatio'].join(', ')}`, 'error');
              return;
            }
            this.creativeSubmitData[index]['aspectRatio'] = aspectRatio;
            this.creativeSubmitData[index]['file'] = file;
            this.creativeSubmitData[index]['name'] = file.name;
            this.creativeSubmitData[index]['fileSize'] = file.size;
            if (!this.extension) {
              this.extension = extension[0];
            }
            this.cdr.detectChanges();
          };
        } else if (this.adSubmitData?.['type']?.['name']) {
          this.creativeSubmitData[index]['file'] = file;
          this.creativeSubmitData[index]['name'] = file.name;
          this.creativeSubmitData[index]['fileSize'] = file.size;
          if (!this.extension) {
            this.extension = extension[0];
          }
          this.cdr.detectChanges();
        }
      }
    });
  }

  audioDropped(files: NgxFileDropEntry[]) {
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
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event: any) => {
        if (this.vaidations['size'] && file.size > this.vaidations['size']) {
          this.utilService.setToast(`File cannot be uploaded as the file size is greater than the limit of ${this.fileSizePipe.transform(this.vaidations['size'])}`, 'error');
          return;
        }
        let audio = new Audio();
        audio.src = event.target.result;
        audio.onloadedmetadata = (audioFile: any) => {
          if (this.vaidations['duration'] && audioFile.currentTarget.duration > this.vaidations['duration']) {
            this.utilService.setToast(`File cannot be uploaded as the duration is greater than the limit of ${this.vaidations['duration']} secs`, 'error');
            return;
          }
          if (this.creativeData.length && this.creativeData[0].duration != parseInt(audioFile.currentTarget.duration)) {
            this.utilService.setToast('All audio files must be of same duration', 'error');
            return;
          }
          let bitRate = Math.ceil(Math.round((file.size / 128) / audioFile.currentTarget.duration) / 16) * 16;
          if (this.vaidations['bitRate']?.length && !this.vaidations['bitRate'].includes(bitRate)) {
            this.utilService.setToast(`File cannot be uploaded as the bit-rate is ${bitRate} kbps. Allowed bit-rates are: ${this.vaidations['bitRate'].join(', ')} kbps`, 'error');
            return;
          }
          file['file'] = reader.result;
          let newCreative = {};
          newCreative['file'] = file;
          newCreative['bypassUrl'] = this.domSanitizer.bypassSecurityTrustResourceUrl(reader.result as string);
          newCreative['name'] = file.name;
          newCreative['fileSize'] = file.size;
          newCreative['oms_ad'] = this.adData.id;
          newCreative['duration'] = parseInt(audioFile.currentTarget.duration);
          newCreative['bitrate'] = bitRate;
          this.creativeData.push(newCreative);
          this.creativeSubmitData.push(newCreative);
          this.cdr.detectChanges();
        };
      };
    });
  }

  openHtmlPopup(index: number) {
    let externalData = {
      customCode: ''
    };
    if (this.creativeSubmitData[index]?.file) {
      externalData.customCode = atob(this.creativeSubmitData[index].file.file.replace('data:text/html;base64,',''));
    }
    this.dataShare.showDialogBox({
      title: 'Custom code',
      formName: 'vmax_creative_html_custom_code',
      formData: externalData,
      darkForm: true,
      actions: [
        {
          text: 'Cancel',
          class: 'btn btn-light btn-lg sbh-14 d-color mr-2',
          onClick: () => {
            this.dataShare.closeDialogBox();
          }
        }, {
          text: 'Save',
          class: 'btn btn-primary sbh-14 btn-lg',
          closeable: false,
          submit: true,
          onClick: (event: any) => {
            this.saveHtml(event, index);
          }
        }
      ]
    });
  }

  saveHtml(event: any, index: number) {
    let code = btoa(event['customCode']);
    let filename = this.creativeSubmitData[index]?.name || ('auto_generated_file_' + new Date().getTime() + '.html');
    let fileData = {
      lastModified: new Date().getTime(),
      type: 'text/html',
      webkitRelativePath: ''
    };
    let file = new File([event['customCode']], filename, fileData);
    file['file'] = 'data:text/html;base64,' + code;
    this.creativeSubmitData[index]['file'] = file;
    this.dataShare.closeDialogBox();
    this.cdr.detectChanges();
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
        this.creativeSubmitData[index] = {};
      } else {
        this.deleteConfirmation(index);
      }
    }
  }

  listener(formGroup: UntypedFormGroup) {
    this.adForm = formGroup;
    if (formGroup.controls?.['vmax_via']) {
      formGroup.controls['vmax_via'].valueChanges.pipe(pairwise()).subscribe(([previousValue, currentValue]) => {
        this.isExternalUrl = currentValue?.name === 'External URL';
        if (previousValue != currentValue) {
          this.adSubmitData['vmax_via'] = currentValue;
          let deleteApis: Observable<any>[] = [];
          let deletedFiles: number[] = [];
          this.creativeData.forEach((creative, index) => {
            if (creative?.id) {
              deleteApis.push(this.service.deleteBaseUrl('adservers/vmax_creative/', creative.id));
            }
            deletedFiles.push(index);
          });
          forkJoin(deleteApis).subscribe();
          deletedFiles.reverse().forEach(index => {
            if (this.adSubmitData?.['vmax_via']?.name === 'Audio') {
              this.creativeData.splice(index, 1);
              this.creativeSubmitData.splice(index, 1);
            } else if (this.adSubmitData?.['vmax_via']?.name === 'Audio') {
              this.creativeData = [{
                oms_ad: this.adData.id
              }];
              this.creativeSubmitData = [{}];
            } else {
              this.creativeData[index] = {
                oms_ad: this.adData.id,
                file_type: this.creativeData[index]['file_type']
              };
              this.creativeSubmitData[index] = {};
            }
            if (this.isExternalUrl) {
              this.isUrlClick[index] = false;
            }
          });
          this.setInitialData(true);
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
    let size = this.apiResponse[2][0]['config'][this.adSubmitData?.['type'].name];
    if (!size.hasOwnProperty('data')) {
      if (size[this.adSubmitData?.['vmax_via']?.name ? this.adSubmitData?.['vmax_via']?.name : 'Video']) {
        size = size[this.adSubmitData?.['vmax_via']?.name ? this.adSubmitData?.['vmax_via']?.name : 'Video'];
      } else if (size[this.adSubmitData?.['ad_template']?.name]) {
        size = size[this.adSubmitData?.['ad_template']?.name];
      }
    }
    this.sizes = size['data'] ? size['data'] : [];
    this.acceptFileTypes = size['acceptFileTypes'];
    this.vaidations = size?.validations;
    let vmaxAdDimension = this.apiResponse[1]['results'][0]['file_type'];
    if (this.adSubmitData?.['vmax_via']?.name === 'Audio') {
      this.creativeData = via ? [] : [...this.apiResponse[0]['results']];
    } else if (this.adSubmitData?.['vmax_via']?.name === 'Vast Wrapper') {
      if (!this.apiResponse[0]['results'].length || via) {
        this.creativeData = [{
          oms_ad: this.adData.id
        }];
      } else {
        this.creativeData = [...this.apiResponse[0]['results']];
      }
    } else {
      if (via) {
        this.extension = '';
      }
      if (!via && this.apiResponse[0]['results'].length) {
        const regex = /(?:\.([^.]+))?$/;
        this.extension = regex.exec(this.apiResponse[0]['results'][0]['name'])[0];
      }
      this.creativeData = [...this.sizes.map((el, index) => {
        let existing = via ? null : this.apiResponse[0]['results'].find((exist: any) => exist.file_type.name == el.name);
        if (this.isExternalUrl && existing) {
          this.isUrlClick[index] = true;
        }
        return existing ? existing : {
          oms_ad: this.adData.id,
          file_type: vmaxAdDimension.find((dimension: any) => dimension.name == el.name).id
        };
      })];
    }
    this.creativeSubmitData = [...this.creativeData.map(el => { return {} })];
    this.cdr.detectChanges();
  }

  deleteAudio(index: number) {
    if (this.creativeData?.['id']) {
      this.deleteConfirmation(index);
    } else {
      this.creativeData.splice(index, 1);
      this.creativeSubmitData.splice(index, 1);
    }
  }

  deleteConfirmation(index: number) {
    this.dataShare.showDialogBox({
      icon: 'icon2-warning',
      title: 'Delete',
      message: 'Are you sure you want to delete this creative',
      irreversible: true,
      actions: [
        {
          text: 'Cancel',
          class: 'btn btn-light btn-lg sbh-14 d-color mr-2',
          onClick: () => {
            this.dataShare.closeDialogBox();
          }
        }, {
          text: 'Delete',
          class: 'btn btn-danger sbh-14 btn-lg',
          closeable: false,
          onClick: () => {
            this.delete(index);
          }
        }
      ]
    });
  }

  delete(index: number) {
    this.service.deleteBaseUrl('adservers/vmax_creative/', this.creativeData[index]['id']).subscribe(result => {
      this.dataShare.setPageReload(true);
      this.dataShare.closeDialogBox();
      if (this.adSubmitData?.['vmax_via']?.name === 'Audio') {
        this.creativeData.splice(index, 1);
        this.creativeSubmitData.splice(index, 1);
      } else {
        this.creativeData[index] = {
          oms_ad: this.adData.id,
          file_type: this.creativeData[index]['file_type']
        };
        this.creativeSubmitData[index] = {};
        if (!this.creativeData.filter(creative => creative.file).length && !this.creativeSubmitData.filter(creative => creative.file).length) {
          this.extension = '';
        }
      }
      if (this.isExternalUrl) {
        this.isUrlClick[index] = false;
      }
      this.utilService.setToast('File deleted successfully.', 'success');
      this.cdr.detectChanges();
    });
  }

  selection(event: any, index: number) {
    event.preventDefault();
    if (this.isUrlClick[index]) {
      if (this.creativeData[index].id) {
        this.deleteConfirmation(index);
      } else {
        this.creativeSubmitData[index] = {};
        this.isUrlClick[index] = false;
      }
    } else {
      this.isUrlClick[index] = true;
    }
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
    if (this.isExternalUrl) {
      if (!this.adForm.controls['vast_xml_url'].value) {
        this.utilService.setToast('Please enter the external URL', 'error');
        return;
      }
      if (!Object.keys(this.isUrlClick).filter(key => this.isUrlClick[key]).length) {
        this.utilService.setToast('Please select atleast one creative', 'error');
        return;
      }
    } else if (this.adSubmitData?.['vmax_via']?.name == 'Vast Wrapper') {
      if (!this.vastValid) {
        this.utilService.setToast('Please enter the Vast URL', 'error');
        return;
      }
    } else {
      if (!this.creativeData.filter(creative => creative.file).length && !this.creativeSubmitData.filter(creative => creative.file).length) {
        this.utilService.setToast('Please add atleast one creative', 'error');
        return;
      }
    }
    this.submitTrigger++;
    this.dataShare.setLoaderState({ loading: true });
    setTimeout(() => {
      let apiArray: Array<Observable<any>> = [];
      apiArray.push(this.service.patchBaseURL('core/ad/', this.adData.id, this.adSubmitProcessedData));
      this.creativeData.forEach((creative: any, index: number) => {
        if (!(Object.keys(this.creativeSubmitData[index]).length || (this.isExternalUrl && this.isUrlClick[index]))) {
          return;
        }
        if (this.sizes?.[index]?.['width'] && this.sizes?.[index]?.['height']) {
          this.creativeSubmitData[index]['width'] = this.sizes[index]['width'];
          this.creativeSubmitData[index]['height'] = this.sizes[index]['height'];
        }
        let form = new FormData();
        Object.keys(this.creativeSubmitData[index]).forEach(key => {
          let value = this.creativeSubmitData[index][key];
          if (value && Array.isArray(value)) {
            value = JSON.stringify(value);
          }
          form.append(key, value);
        });
        if (creative.id) {
          apiArray.push(this.service.patchFormDataBaseURL('adservers/vmax_creative/', creative.id, form));
        } else {
          form.append('oms_ad', this.creativeData[index]?.oms_ad?.id ? this.creativeData[index]?.oms_ad?.id : this.creativeData[index]?.oms_ad);
          if (!['Audio', 'Vast Wrapper'].includes(this.adSubmitData?.['vmax_via']?.name)) {
            form.append('file_type', this.creativeData[index]?.file_type?.id ? this.creativeData[index]?.file_type?.id : this.creativeData[index]?.file_type);
          }
          apiArray.push(this.service.postFormDataBaseURL('adservers/vmax_creative/', form));
        }
      });
      forkJoin(apiArray).subscribe(result => {
        this.dataShare.setPageReload(true);
        this.dataShare.setLoaderState({ loading: false });
        this.utilService.setToast('Creatives updated successfully', 'success');
        this.ngOnDestroy();
      });
    }, 500);
  }

  gcd(a: number, b: number): number {
    return (b == 0) ? a : this.gcd(b, a % b);
  }

  ngOnDestroy(): void {
    this.modalService.hide(12);
    this.dataShare.closeDialogBox();
  }
}
