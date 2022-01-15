import { Component, SimpleChanges, Input, Output, EventEmitter } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { CreativesService } from 'src/app/_services/creatives.service';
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

  @Output() public fileIndexChanged = new EventEmitter<number>();

  constructor(
    private creativesService: CreativesService,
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

  handleFileRemoved(index) {
    // If the file has an ID, it is a saved file. Delete using API call. 
    if (this.overallForm.controls[index].value['adID']) {
      this.service.deleteAd(this.overallForm.controls[index].value['adID']).toPromise()
      .then(result => {
          if (result) {
            this.creativesService.reloadPageAndTab();
          }
        })
    } else {
      this.overallForm.removeAt(index);
      this.creativeIds.splice(index, 1);
      this.files.splice(index, 1);

      if (index > 1) {
        this.setActiveFileIndex(index - 1);
      } else {
        this.setActiveFileIndex(0);
      }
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