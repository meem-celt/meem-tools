import { Component, OnInit, OnChanges, SimpleChanges, Input, Output, EventEmitter } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { CreativesService } from 'src/app/_services/creatives.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
@Component({
  selector: 'creatives-list',
  templateUrl: './creatives-list.component.html',
  styleUrls: ['./creatives-list.component.scss']
})

export class CreativesListComponent implements OnInit, OnChanges {
  @Output() fileIndexChanged = new EventEmitter<number>();
  @Output() deleteEvent = new EventEmitter<number>();
  @Input() name: string;
  @Input() activeFileIndex: number;
  @Input() files = [];
  @Input() creativeFileFormats: any;
  @Input() edit: boolean;
  subject = new Subject<string>();
  searchValue: string;
  isExpanded = false;
  creativeTypes = [
    {
      label: 'All',
      key: ''
    },
    {
      label: 'VAST Url',
      key: 'videoVastURL'
    },
    {
      label: 'Image',
      key: 'image'
    },
    {
      label: 'Video',
      key: 'video'
    },
    {
      label: 'Placeholder',
      key: 'Placeholder'
    }
  ];
  selectedType = {
    label: 'All',
    key: ''
  };

  constructor(
    public creativesService: CreativesService,
    private dataShare: DataShareService,
    private utilService: UtilsService
  ) { }

  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchValue = searchTextValue;
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.files && changes.files.currentValue !== undefined) {
      this.files = changes.files.currentValue;
      // this.files.forEach((file, index) => {
      //   if (file.type === 'file') {
      //     if (this.utilService.isFileExtensionMatching(file.file.name, this.creativeFileFormats.image)) {
      //       this.getImageDimensions(file.file, index);
      //     }
      //   }
      // })
    }
  }

  // getImageDimensions(file, index) {
  //   if (this.utilService.isFileExtensionMatching(file.name, this.creativeFileFormats.image)) {
  //     let img = new Image();
  //     img.src = window.URL.createObjectURL(file);
  //     img.onload = () => {
  //       this.files[index]['imgDimensions'] = img.naturalWidth + 'x' + img.naturalHeight;
  //     }
  //   }
  // }

  setActiveFileIndex(index: number) {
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

  onValueChanges(e: string) {
    this.subject.next(e);
  }

  fileLoaded(file: any, event: any) {
    if (file['type']['key'] == 'image') {
      file['dimensions'] = event.target.naturalWidth + ' x ' + event.target.naturalHeight;
    } else if (file['type']['key'] == 'video') {
      file['dimensions'] = event.target.videoWidth + ' x ' + event.target.videoHeight;
    }
    file['fileFormat'] = file.file?.name ? file.file.name.slice(file.file.name.lastIndexOf('.') + 1, file.file.name.length) : '';
  }

  get searchEmpty(): boolean {
    return this.files.length == 0 || this.files.filter(file => {
      return (!this.searchValue || file['name'].includes(this.searchValue)) && (!this.selectedType.key || file['type']['key'] == this.selectedType.key);
    }).length == 0;
  }
}
