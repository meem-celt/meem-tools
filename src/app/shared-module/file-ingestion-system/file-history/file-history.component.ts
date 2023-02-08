import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Subject, debounceTime } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-file-history',
  templateUrl: './file-history.component.html',
  styleUrls: ['./file-history.component.scss']
})
export class FileHistoryComponent {
  @Input() fileData;
  @Input() meta;
  loaded = false;
  scrollLoader = false;
  startHistory = 0;
  searchValue: string = '';
  private subject: Subject<any> = new Subject();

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
