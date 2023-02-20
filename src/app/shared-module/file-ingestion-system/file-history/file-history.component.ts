import { ChangeDetectorRef, Component, HostListener, Input } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Subject, debounceTime } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-file-history',
  templateUrl: './file-history.component.html',
  styleUrls: ['./file-history.component.scss']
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
    private dataShare: DataShareService) {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.fileData = [];
      this.searchValue = searchTextValue;
      (this.meta?.isSearchUsingURL && this.meta?.url) ? this.filterDataBySearchText() : '';
    });
  }

  ngOnInit() {
    if (this.meta?.url) {
      this.resetParams();
      this.reloadData();
    }
  }

  reloadData() {
    this.dataFetch = false;
    this.dataShare.setLoaderState({ loading: true, loaderPosition: (this.meta?.loaderPosition ? this.meta?.loaderPosition : 50) });
    this.getData();
  }

  filterDataBySearchText() {
    this.resetParams();
    this.reloadData();
  }

  resetParams() {
    this.resetData();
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

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('history-scroll');
    if (Math.round(obj.scrollTop) === (obj.scrollHeight - obj.offsetHeight) && this.startHistory !== null) {
      this.params['start'] = this.startHistory;
      if (!this.scrollLoader)
        this.getData();
    }
  }
}
