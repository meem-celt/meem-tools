import { Component, SimpleChanges, Input, Output, EventEmitter } from '@angular/core';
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

  @Output() public fileIndexChanged = new EventEmitter<number>();

  constructor(
    public creativesService: CreativesService,
    private dataShare: DataShareService,
    private utilService: UtilsService,
    private service: ApiService
  ) { }

  ngOnInit() {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.files && changes.files.currentValue !== undefined) {
      this.files = changes.files.currentValue;
      this.files.forEach((file, index) => {
        if (file.type === 'file') {
          if (this.checkIfImage(file.file.name)) {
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
    if (this.checkIfImage(file.name)) {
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
            this.deleteAd(index);
          }
        }
      ]
    });
  }

  deleteAd(index) {
    // If the file has an ID, it is a saved file. Delete using API call. 
    if (this.overallForm.controls[index].value['adID']) {
      this.service.deleteAd(this.overallForm.controls[index].value['adID']).toPromise()
        .then(result => {
          this.dataShare.closeDialogBox();
          this.creativesService.reloadPageAndTab();
        }).catch(error => {
          this.dataShare.closeDialogBox();
          this.utilService.setToast('Ad could not be deleted as it has been pushed.', 'error');
        });
    } else {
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

  checkIfImage(filename) {
    if (filename) {
      if (!filename.match(/.(jpg|jpeg|png|gif)$/i)) {
        return false;
      } else {
        return true;
      }
    }
  }
}