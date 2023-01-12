import { Component, OnInit, Input, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { debounceTime, Subject, Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { UserService } from 'src/app/_services/user.service';

@Component({
  selector: 'app-dashboard-multi-select-dropdown',
  templateUrl: './dashboard-multi-select-dropdown.component.html',
  styleUrls: ['./dashboard-multi-select-dropdown.component.scss']
})
export class DashboardMutliSelectDropdownComponent implements OnInit {
  @ViewChild('dropdownList') dropdownList: ElementRef;
  @Input() form: UntypedFormGroup;
  @Input() fields: any;
  isExpanded = false;
  data: any;
  allOptions = [];
  options = [];
  firstOption: any;
  searchText = '';
  selectedOptions = [];
  dataSubscription: Subscription;
  displayText = 'All';
  start = 0;
  loader = true;
  selectAll: boolean;
  rightAlign = false;
  subject: Subject<string> = new Subject();

  constructor(private api: ApiService, private cdr: ChangeDetectorRef, private userService: UserService) { }

  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(text => {
      this.searchText = text;
      this.loader = true;
      this.options = [];
      this.start = 0;
      this.getData();
    });
    this.setDefaultCurrentUser();
    this.setSelectAll();
    if (!this.fields?.metaData?.selectAll) {
      this.getData();
    }
    if (this.fields.metaData?.rightAlign) {
      this.rightAlign = this.fields.metaData.rightAlign;
    }
  }

  setDefaultCurrentUser() {
    if (this.fields.metaData?.setDefaultCurrentUser) {
      this.api.getSalesPersonId(this.userService?.userProfileDetails?.id).subscribe(salesPerson => {
        if (salesPerson.results?.length) {
          this.selectedOptions = [...salesPerson.results];
          this.applyChanges();
        }
        this.cdr.detectChanges();
      });
    }
  }

  setSelectAll() {
    if (this.fields?.metaData?.selectAll) {
      let url = this.fields.url;
      if (!this.fields.metaData?.isCustomApi) {
        url += 'noPagination=true';
      }
      this.api.getTypeHeadSearch(url).subscribe((result) => {
        if (result?.results) {
          result = result.results;
        }
        if (result.length) {
          if (this.fields.metaData?.customIdField) {
            result = result.map((row: any) => { return { id: row[this.fields.metaData.customIdField], name: row['name'] } } );
          }
          this.selectAll = true;
          this.allOptions = [...result];
          this.options = [...result];
          if (!(this.fields.metaData?.setDefaultCurrentUser && this.selectedOptions.length)) {
            this.selectedOptions = [...result];
          }
          this.applyChanges();
          this.cdr.detectChanges();
        }
      });
    }
  }

  getData() {
    let params = {};
    if (!this.fields?.metaData?.isCustomApi) {
      params['length'] = 10;
      params['start'] = this.start;
    }
    params['search'] = this.searchText;
    let url = this.fields.url.concat(this.api.toQueryParams(params)) + '&';
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.api.getBaseURL(url).subscribe(result => {
      if (this.fields.metaData?.customIdField) {
        result.results = result.results.map((row: any) => { return { id: row[this.fields.metaData.customIdField], name: row['name'] } } );
      }
      this.options = [...this.options, ...result.results];
      this.start = result.next ? (this.start + 10) : -1;
      this.loader = false;
      this.cdr.detectChanges();
    });
  }

  onDropDownClick(event: any) {
    this.isExpanded = !this.isExpanded;
    const top = (event.clientY + 10) + 'px';
    const left = (event.clientX - (this.rightAlign ? 0 : 300)) + 'px';
    const insetString =`inset: ${top} auto auto ${left}`;

    setTimeout(() => {
      this.dropdownList.nativeElement.style = insetString;
    }, 50);
  }

  search(text: string) {
    this.subject.next(text);
  }

  isChecked(id: number) {
    let output = false;
    const data = [...this.selectedOptions];
    if (data.findIndex((x: any) => x.id === id) !== -1) {
      output = true;
    }
    return output;
  }

  isCheckedAll() {
    return this.allOptions.length > 0 && this.allOptions.length == this.selectedOptions.length;
  }

  setValue(opt: any, event: any) {
    let data = [...this.selectedOptions];
    if (event.target.checked) {
      data.push(opt);
    } else {
      let index = data.findIndex(x => x.id === opt.id);
      if (index > -1) {
        data.splice(index, 1);
      }
    }
    this.selectedOptions = [...data];
    this.cdr.detectChanges();
  }

  setAll(event: any) {
    this.selectedOptions = event.target.checked ? [...this.allOptions] : [];
    this.cdr.detectChanges();
  }

  onScroll(event: any) {
    let element = event.target;
    let atBottom = Math.round(element.scrollHeight - element.scrollTop) === element.clientHeight;

    if (atBottom && this.start > -1) {
      this.getData();
    }
  }

  applyChanges() {
    if (this.selectAll && this.allOptions.length == this.selectedOptions.length && !this.fields.metaData?.setAll) {
      this.form.controls[this.fields.key].setValue([]);
    } else {
      this.form.controls[this.fields.key].setValue(this.selectedOptions);
    }
    this.displayText = this.getDisplayText();
  }

  getDisplayText() {
    let values = this.form.controls[this.fields.key].value;
    if (values && values.length > 0) {
      if (values.length === 1) {
        return values[0]['name'];
      } else if (values.length > 1) {
        return `${values.length} options selected`;
      }
    } else {
      return 'All';
    }
  }
}
