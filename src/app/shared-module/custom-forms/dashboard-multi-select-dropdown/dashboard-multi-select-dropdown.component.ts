import { Component, OnInit, Input, ChangeDetectionStrategy, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-dashboard-multi-select-dropdown',
  templateUrl: './dashboard-multi-select-dropdown.component.html',
  styleUrls: ['./dashboard-multi-select-dropdown.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardMutliSelectDropdownComponent implements OnInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @ViewChild('dropdownList') dropdownList: ElementRef;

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
  loader = false;
  selectAll: boolean;
  rightAlign = false;

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.setSelectAll();
    this.getData();
    if (this.fields.metaData?.rightAlign) {
      this.rightAlign = this.fields.metaData.rightAlign;
    }
  }

  setSelectAll() {
    if (this.fields && this.fields.metaData && this.fields.metaData['selectAll']) {
      this.api.getTypeHeadSearch(this.fields.url + 'noPagination=true').subscribe((result) => {
        if (result.length > 0) {
          this.selectAll = true;
          this.allOptions = [...result];
          this.selectedOptions = [...result];
          this.cdr.detectChanges();
        }
      });
    }
  }

  getData() {
    let params = {};
    params['length'] = 10;
    params['start'] = this.start;
    params['search'] = this.searchText;
    let url = this.fields.url.concat(this.api.toQueryParams(params)) + '&';
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.api.getBaseURL(url).subscribe(result => {
      this.options = [...this.options, ...result.results];
      this.start = result.next ? (this.start + 10) : -1;
      this.loader = false;
      this.cdr.detectChanges();
    });
  }

  onDropDownClick(event) {
    this.isExpanded = !this.isExpanded;
    const top = event?.clientY + 6 + 'px';
    const left = this.rightAlign?  event?.clientX + 'px': event?.clientX - 300 + 'px';
    const insetString =`inset: ${top} auto auto ${left}`;
    setTimeout(() => { // Settimeout is added for the bootstrap dropdown animation to work
      this.dropdownList.nativeElement.style = insetString;      
    }, 10);
  }

  search(text: string) {
    this.searchText = text;
    this.loader = true;
    this.options = [];
    this.start = -1;
    this.getData();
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
    if (this.selectAll && this.allOptions.length == this.selectedOptions.length) {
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
