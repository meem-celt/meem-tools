import { Component, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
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
  adData = {
    type: 'image'
  };
  acceptFileTypes = '*';
  sizes: any[] = [];
  adSubmitData: any;
  creativeSubmitData: any[] = [];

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
    //   this.adData = result;
      if (this.adData.type == 'image') {
        this.acceptFileTypes = '.jpg,.jpeg,.png';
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
        }];
      }
      this.creativeSubmitData = [...this.sizes];
      this.dataShare.setLoaderState({ loading: false });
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
    console.log(fileEntry);
    fileEntry.file((file: File) => {
      console.log(file);
      if (this.sizes[index]['size'] && file.size > this.sizes[index]['size']) {
        this.utilService.setToast(`File cannot be uploaded as the file size is greater than the limit of ${this.fileSizePipe.transform(this.sizes[index]['size'])}`, 'error');
        return;
      }
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = () => {
        file['file'] = reader.result;
      }
      // this.handleFileUpload(file);
    });
  }

  ngOnDestroy(): void {
    this.modalService.hide(12);
    this.dataShare.closeDialogBox();
  }
}
