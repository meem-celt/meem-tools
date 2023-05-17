import { Component, OnInit, OnChanges, SimpleChanges, Input, Output, EventEmitter } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { CreativesService } from 'src/app/_services/creatives.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { FileSizePipe } from 'src/app/_pipes/file-size/file-size.pipe';

@Component({
  selector: 'creatives-list',
  templateUrl: './creatives-list.component.html',
  styleUrls: ['./creatives-list.component.scss']
})
export class CreativesListComponent implements OnInit, OnChanges {
  @Output() fileIndexChanged = new EventEmitter<number>();
  @Output() deleteEvent = new EventEmitter<number>();
  @Output() searchEvent = new EventEmitter<any>();
  @Output() scrollEvent = new EventEmitter<any>();
  @Output() setData = new EventEmitter<any>();
  @Input() name: string;
  @Input() activeFileIndex: number;
  @Input() files = [];
  @Input() creativeFileFormats: any;
  @Input() importFileFormats: string;
  @Input() edit: boolean;
  @Input() selectedTab: string;
  subject = new Subject<string>();
  scrolling = new Subject<boolean>();
  searchValue: string;
  isExpanded = false;
  allCreativeTypes = [
    {
      label: 'All',
      key: ''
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
      label: 'Audio',
      key: 'audio'
    },
    {
      label: 'Overlay',
      key: 'overlay'
    },
    {
      label: 'Video VAST Url',
      key: 'videoVastURL'
    },
    {
      label: 'Audio VAST Url',
      key: 'audioVastURL'
    },
    {
      label: 'Overlay VAST Url',
      key: 'overlayVastURL'
    }
  ];
  creativeTypes: Array<{}>;
  selectedType = {
    label: 'All',
    key: ''
  };

  constructor(public creativesService: CreativesService, private dataShare: DataShareService,
    private fileSizePipe: FileSizePipe) { }

  ngOnInit(): void {
    this.creativeTypes = this.allCreativeTypes.filter(type => (type.key === '' || this.importFileFormats.split(',').includes(type.key)));
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchValue = searchTextValue;
      this.search();
    });
    this.scrolling.pipe(debounceTime(500)).subscribe(scroll => {
      this.scrollEvent.emit(true);
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.files && changes.files.currentValue !== undefined) {
      this.files = changes.files.currentValue;
    }
  }

  search() {
    let params = { start: 0 };
    if (this.searchValue) {
      params['name__icontains'] = this.searchValue;
    }
    if (this.selectedType?.key) {
      params['type__key'] = this.selectedType.key;
    }
    this.searchEvent.emit(params);
  }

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
          class: "btn btn-light btn-lg sbh-14 d-color me-2",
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
    let file_name = '';
    if (file.file?.name) {
      file_name = file.file.name;
    } else if (file.file_name) {
      file_name = file.file_name;
    }
    if (file_name) {
      file['fileFormat'] = file_name.slice(file_name.lastIndexOf('.') + 1, file_name.length);
    }
    if (!file.size && file.file_size) {
      file['size'] = this.fileSizePipe.transform(file.file_size);
    }
  }

  check(index: number, event: any) {
    this.setData.emit({ index, data: { isSelected: event.target.checked } });
    event.stopPropagation();
  }

  scroll(event: any) {
    let obj = event.target;
    if ((obj.scrollTop / (obj.scrollHeight - obj.offsetHeight)) * 100 > 97) {
      this.scrolling.next(true);
    }
  }
}
