import { Component, OnInit, AfterViewInit, Input, ViewChild, ElementRef, ChangeDetectorRef, HostListener } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-select-org',
  templateUrl: './select-org.component.html',
  styleUrls: ['./select-org.component.scss']
})
export class SelectOrgComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @ViewChild('dropDown') dropDown: ElementRef;
  show = false;
  options: any = [];
  valueDropDown: {};
  searchText: string = '';
  next = 0;
  initial_state = true;
  fetchDropdOwnData = false;
  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    this.getData();
    this.search('');
    if (!this.fields.url && this.fields.options) {
      this.options = this.fields.options;
    }
    if (this.form && this.form.controls && this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
      this.initial_state = false;
    }
    this.form.controls[this.fields.key].valueChanges.subscribe((result) => {
      this.valueDropDown = result ? result : [];
    });
    this.cdr.detectChanges();
  }

  @HostListener('document:mousedown', ['$event'])
  onGlobalClick(event): void {
    if (this.dropDown && !this.dropDown.nativeElement.contains(event.target)) {
      this.show = false;
    } else {
      if (!this.show) {
        this.fetchDropdOwnData = false;
      }
    }
  }


  getValue() {
    if (this.valueDropDown && this.valueDropDown['salesPersonName']) {
      return this.valueDropDown['salesPersonName'].concat('-' + this.valueDropDown['salesPersonType']);
    } else {
      return this.fields.placeHolder;
    }
  }

  getData(params = {}) {
    if (this.next == null) {
      return;
    }
    params['start'] = this.next;
    if (this.searchText) {
      params['search'] = this.searchText;
    }
    this.service.getBaseURL(this.fields.url + this.service.toQueryParams(params)).subscribe({ next: result => {
      this.fetchDropdOwnData = true;
      if (result['previous'] == null) {
        this.options = result;
      } else {
        this.options = this.options.concat(result);
      }
      if (result['next'] !== null) {
        this.next += 10;
      } else {
        this.next = null;
      }
    }, error: (error: HttpErrorResponse) => {
      if (error.status === 400) {
        this.options = [];
        this.next = null;
      }
    }});
  }

  search(search) {
    this.searchText = search;
    if (this.fields.url) {
      this.next = 0;
      this.getData();
    }
  }

  setValue(value) {
    this.initial_state = false;
    if (JSON.stringify(value) !== JSON.stringify(this.valueDropDown)) {
      this.valueDropDown = value;
      this.form.controls[this.fields.key].setValue(value);
      this.show = !this.show;
    }
  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('typehead-dropdown-scroller');
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight) === (obj.scrollHeight - obj.offsetHeight)) {
      this.getData();
    }
  }

  isSelect(opt) {
    if (this.valueDropDown && opt.id === this.valueDropDown['id']) {
      return true;
    }
    return false;
  }
}