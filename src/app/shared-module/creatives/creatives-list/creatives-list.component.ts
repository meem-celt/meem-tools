import { Component, SimpleChanges, Input, Output, EventEmitter } from '@angular/core';
import { CreativesService } from 'src/app/_services/creatives.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
@Component({
  selector: 'creatives-list',
  templateUrl: './creatives-list.component.html',
  styleUrls: ['./creatives-list.component.scss']
})

export class CreativesListComponent {
  @Output() fileIndexChanged = new EventEmitter<number>();
  @Output() deleteEvent = new EventEmitter<number>();
  @Input() name: string;
  @Input() activeFileIndex: number;
  @Input() files = [];
  @Input() creativeFileFormats: any;

  constructor(
    public creativesService: CreativesService,
    private dataShare: DataShareService,
    private utilService: UtilsService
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

  handleFileRemoved(index: number, event: any) {
    event.stopPropagation();
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: 'Delete ' + (this.name.includes('Invidi') ? 'Ad' : 'Creative'),
      irreversible: true,
      message: `Are you sure you want to delete ${this.files[index]['name']}?`,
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
            this.deleteEvent.emit(index);
          }
        }
      ]
    });
  }
}
