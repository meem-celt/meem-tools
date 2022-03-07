import { Component, SimpleChanges, Input, Output, EventEmitter } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { CreativesService } from 'src/app/_services/creatives.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
@Component({
  selector: 'creatives-list',
  templateUrl: './creatives-list.component.html',
  styleUrls: ['./creatives-list.component.scss']
})

export class CreativesListComponent {

  @Input() overallForm: any;
  @Input() activeFileIndex = 0;
  @Input() files = [];
  @Input() creativeIds = [];
  @Input() form;
  @Input() isCreativeRepository: boolean;
  @Input() creativeFileFormats: any;

  @Output() public fileIndexChanged = new EventEmitter<number>();

  constructor(
    public creativesService: CreativesService,
    private dataShare: DataShareService,
    private utilService: UtilsService,
    private service: ApiService,
    private modalService: BsModalService,
  ) { }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.files && changes.files.currentValue !== undefined) {
      this.files = changes.files.currentValue;
      this.files.forEach((file, index) => {
        if (file.type === 'file') {
          if (this.utilService.isFileExtensionMatching(file.file.name, this.creativeFileFormats.image)) {
            this.getImageDimensions(file.file, index);
          }
        }
      })
    }
    if (changes.activeFileIndex && changes.activeFileIndex.currentValue !== undefined) {
      this.setActiveFileIndex(changes.activeFileIndex.currentValue);
    }
  }

  getImageDimensions(file, index) {
    if (this.utilService.isFileExtensionMatching(file.name, this.creativeFileFormats.image)) {
      let img = new Image();
      img.src = window.URL.createObjectURL(file);
      img.onload = () => {
        this.files[index]['imgDimensions'] = img.naturalWidth + 'x' + img.naturalHeight;
      }
    }
  }

  setActiveFileIndex(index) {
    this.fileIndexChanged.emit(index);
  }

  handleFileRemoved(index, event) {
    event.stopPropagation();
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: "Delete Ad",
      irreversible: true,
      message: `Are you sure you want to delete ${this.overallForm && this.overallForm.controls[index] && this.overallForm.controls[index].controls['name']['value']}?`,
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => { }
        }, {
          text: "Delete",
          closeable: false,
          class: "btn btn-danger sbh-14 btn-lg",
          onClick: () => {
            if(this.isCreativeRepository) {
              this.deleteCreative(index);
            } else {
              this.deleteAd(index);
            }
          }
        }
      ]
    });
  }

  deleteAd(index) {
    // If the file has an ID, it is a saved file. Delete using API call. 
    if (this.overallForm.controls[index].value['adID']) {
      this.service.deleteAd(this.overallForm.controls[index].value['id']).toPromise()
        .then(result => {
          this.dataShare.closeDialogBox();
          this.creativesService.reloadPageAndTab();
        }).catch(error => {
          this.dataShare.closeDialogBox();
          this.utilService.setToast('Ad could not be deleted as it has been pushed.', 'error');
        });
    } else {
      this.deleteUnSavedCreative(index)
    }
  }

  deleteCreative(index) {
    // If the file has an ID, it is a saved file. Delete using API call. 
    if (this.overallForm.controls[index].value['id']) {
      this.service.deleteCreative(this.overallForm.controls[index].value['id']).toPromise()
        .then(result => {
          this.utilService.setToast('Creative deleted successfully.', 'success');
          this.dataShare.closeDialogBox();
          this.modalService.hide(12);
          // this.creativesService.reloadPageAndTab();
        }).catch(error => {
          this.utilService.setToast('Creative could not be deleted.', 'error');
          this.dataShare.closeDialogBox();
        });
    } else {
      this.deleteUnSavedCreative(index)
    }
  }

  deleteUnSavedCreative(index) {
    this.overallForm.removeAt(index);
    this.creativeIds.splice(index, 1);
    this.files.splice(index, 1);

    if (index > 1) {
      this.setActiveFileIndex(index - 1);
    } else {
      this.setActiveFileIndex(0);
    }
    this.dataShare.closeDialogBox();
  }
}