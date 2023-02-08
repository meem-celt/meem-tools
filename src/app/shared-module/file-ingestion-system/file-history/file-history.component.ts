import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { Subject, debounceTime } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-file-history',
  templateUrl: './file-history.component.html',
  styleUrls: ['./file-history.component.scss']
})
export class FileHistoryComponent {
  @Input() fileData;
  loaded = false;
  scrollLoader = false;
  startHistory = 0;
  isNumber = isNaN;
  searchValue: string = '';
  private subject: Subject<any> = new Subject();
  meta = {
    "url": "core/lead/?fields=id,name&",
    "isSearchBar" : true,
    'height': 350,
    "firstSection": {
      "type": "logo",
      "class": "ic-24 w-color px-2",
      "logo": "lineItem"
    },
    "middleSection": {
      "mainHeader": {
        "key": "title",
        "class": "sbh-14 d-color",
        "width": 200
      },
      "subHeader": {
        class: "sbh-10 d-color ",
        "keysArr": [
          {
            "key": "key1",
            "class": ""
          },
          {
            "key": "key2",
            "class": ""
          },
          {
            "key": "key3",
            "class": ""
          }
        ]
      }
    },
    "lastSection": {
      "mainHeader": {
        "key": "modified_by",
        "class": "t-10 d-color"
      },
      "subHeader": {
        "key": "last_modified",
        "class": "t-10 manatee-color"
      }
    }
  }

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchValue = searchTextValue;
    });
  }

  ngOnInit() {
    this.loaded = true;
    if (this.meta?.url) {
      this.getData();
    }
  }

  getData() {
    this.service.getBaseURL(this.meta.url).subscribe({
      next: result => {
        if (result && result.results && result.results.length > 0) {
          this.fileData = this.fileData.concat(result.results);
          this.startHistory += result.results.length;
        } else {
          this.startHistory = null;
        }
        this.loaded = true;
        this.scrollLoader = false;
        this.cdr.detectChanges();
      }, error: error => {
        this.scrollLoader = false;
        this.loaded = true;
        this.cdr.detectChanges();
      }
    })
  }

  search(searchTextValue: string) {
    this.subject.next(searchTextValue);
  }

  scroll() {

  }
}
