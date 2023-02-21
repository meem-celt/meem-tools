import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { Subject, debounceTime } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-file-history',
  templateUrl: './file-history.component.html'
})
export class FileHistoryComponent {
  @Input() fileData = [];
  @Input() meta;
  dataFetch = false;
  scrollLoader = false;
  startHistory = 0;
  searchValue: string = '';
  params = {};
  private subject: Subject<any> = new Subject();

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef,
    private dataShare: DataShareService) { }

  ngOnInit() {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.fileData = [];
      this.searchValue = searchTextValue;
      if (this.meta?.isSearchUsingURL && this.meta?.url) {
        this.filterDataBySearchText();
      }
    });
    if (this.meta?.url) {
      this.filterDataBySearchText();
    }
  }

  reloadData() {
    this.dataFetch = false;
    this.dataShare.setLoaderState({ loading: true, loaderPosition: (this.meta?.loaderPosition ? this.meta?.loaderPosition : 50) });
    this.getData();
  }

  filterDataBySearchText() {
    this.resetData();
    this.reloadData();
  }

  resetData() {
    this.startHistory = 0;
    this.params = this.meta?.urlParams ? this.meta.urlParams : {};
    this.params['start'] = 0;
    (this.meta?.isSearchUsingURL && this.meta?.url) ? this.params['search'] = this.searchValue : '';
  }

  unsetLoader() {
    this.scrollLoader = false;
    this.dataFetch = true;
    this.dataShare.setLoaderState({ loading: false });
    this.cdr.detectChanges();
  }

  getData() {
    if (this.startHistory !== null) {
      this.scrollLoader = true;
      const url = this.meta.url + this.service.toQueryParams(this.params);
      this.service.getBaseURL(url).subscribe({
        next: result => {
          if (result && result.results && result.results.length > 0) {
            this.fileData = this.fileData.concat(result.results);
            this.startHistory += result.results.length;
          } else {
            this.startHistory = null;
          }
          this.unsetLoader();
        }, error: error => {
          this.unsetLoader();
        }
      });
    }
  }

  search(searchTextValue: string) {
    this.subject.next(searchTextValue);
  }

  scroll(event: any) {
    let obj = event.target;
    if ((obj.scrollTop / (obj.scrollHeight - obj.offsetHeight)) * 100 > 97 && this.startHistory !== null) {
      this.params['start'] = this.startHistory;
      if (!this.scrollLoader) {
        this.getData();
      }
    }
  }
}
