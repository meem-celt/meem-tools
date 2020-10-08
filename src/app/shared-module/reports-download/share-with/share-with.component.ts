import { Component, Input, HostListener } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-share-with',
  templateUrl: './share-with.component.html',
  styleUrls: ['./share-with.component.scss']
})
export class ShareWithComponent {
  private subject: Subject<any> = new Subject();
  @Input() id;
  @Input() persons;
  salesPerson = [];
  next = 0;
  searchTextValue = '';

  constructor(private api: ApiService) {
    this.getData();
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.salesPerson = [];
      this.next = 0;
      this.searchTextValue = searchTextValue;
      this.getData();
    });
  }

  getData(params = {}) {
    if (this.next !== null) {
      params['start'] = this.next;
      params['search'] = this.searchTextValue;
      params['ordering'] = "user__username";
      this.api.getTypeHeadSearch('core/users/?fields=id,name&' + this.api.toQueryParams(params)).subscribe(result => {
        if (result.results.length > 0) {
          this.salesPerson = this.salesPerson.concat(result.results);
        }
        if (result['next'] !== null) {
          this.next += 10;
        } else {
          this.next = null;
        }
      });
    }
  }

  isSelect(id) {
    if (id !== null && this.persons) {
      const index = this.persons.findIndex(el => el.id === id);
      if (index === -1) {
        return false;
      } else {
        return true;
      }
    }
  }

  setValue(option) {
    if (option) {
      const index = this.persons.findIndex(el => el.id === option.id);
      if (index === -1) {
        this.persons.push(option);
      } else {
        this.persons.splice(index, 1);
      }
    }
  }

  delete(id) {
    const index = this.persons.findIndex(el => el.id === id);
    if (index > -1) {
      this.persons.splice(index, 1);
    }
  }

  search(value) {
    this.subject.next(value);
  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('report-shareWith-scroll');
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight) === (obj.scrollHeight - obj.offsetHeight) && objScrollHeight !== 0) {
      this.getData();
    }
  }

  updateShareWith() {
    this.api.putReportsJob(this.id.toString() +'/addShareWith/', {'share_with': this.persons.map(el=>el.id)}).subscribe(result => {
      // console.log(this.persons);
    });
  }

  reset() {
    this.persons = [];
    this.updateShareWith();
  }
}
