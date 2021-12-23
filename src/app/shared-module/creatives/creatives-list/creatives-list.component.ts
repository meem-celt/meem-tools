import { Component, SimpleChanges, Input, Output, EventEmitter } from '@angular/core';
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
    this.overallForm.removeAt(index);
    this.creativeIds.splice(index, 1);
    this.files.splice(index, 1);

    if (index > 1) {
        this.setActiveFileIndex(index - 1);
    } else {
      this.setActiveFileIndex(0);
    }
  }

  checkIfImage(filename) {
    if(filename) {
      if (!filename.match(/.(jpg|jpeg|png|gif)$/i)) {
        return false;
      } else {
        return true;
      }
    }
  }
}