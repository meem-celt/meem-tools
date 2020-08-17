import { Component, Input, HostListener, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-typehead-dropdown',
  templateUrl: './typehead-dropdown.component.html',
  styleUrls: ['./typehead-dropdown.component.scss']
})
export class TypeheadDropdownComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @ViewChild('dropDown', { static: false }) dropDown: ElementRef;
  show = false;
  options: any = [];

  valueDropDown: {};
  searchText: string = '';
  disableForm = false;
  next = 0;

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    this.getData();
    if (this.fields.key === 'positionType') {
      let value = this.form.controls[this.fields.key].value;
      this.form['positionSelected'] = value.name;
      if (!this.form['_parent']['positionSelectedId']) {
        this.form['_parent']['positionSelectedId'] = [];
      } else {
        if (!this.form['_parent']['positionSelectedId'].includes(value)) {
          this.form['_parent']['positionSelectedId'].push(value);
        }
      }
    }
    if (this.fields.key === 'midrollIndex' && this.form['positionSelected'] === 'MIDROLL') {
      if (this.form.value.midrollIndex && !this.form['_parent']['Midroll']) {
        this.form['_parent']['Midroll'] = [this.form.value.midrollIndex];
      } else {
        if (this.form.value.midrollIndex && !this.form['_parent']['Midroll'].includes(this.form.value.midrollIndex)) {
          this.form['_parent']['Midroll'].push(this.form.value.midrollIndex);
        }
      }
    }

    this.search('');
    if ( this.form.controls[this.fields.key].value 
          && this.form.controls[this.fields.key].value.hasOwnProperty("id") 
          && this.form.controls[this.fields.key].value.hasOwnProperty("name")) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
    } else {
      if (!this.dropDown) {
        this.valueDropDown = { 'name': this.form.controls[this.fields.key].value };
      }
    }
    if (!this.fields.url && this.fields.options) {
      this.options = this.fields.options;
    }
    if (this.fields.metaData && this.fields.metaData['filterByKey'] && this.fields.metaData['filterField']) {
      this.form.controls[this.fields.metaData['filterByKey']].valueChanges.subscribe((value) => {
        this.next = 0;
        let param = {};
        param[this.fields.metaData['filterField']] = value.id; 
        this.getData(param);
      });
    }
    this.cdr.detectChanges();
  }

  @HostListener('document:mousedown', ['$event'])
  onGlobalClick(event): void {
    if (this.dropDown && !this.dropDown.nativeElement.contains(event.target)) {
      this.show = false;
    } else {
      if (this.fields.key === 'positionType') {
        if (this.form['_parent']['positionSelectedId']) {
          const excludedName = this.form['_parent']['positionSelectedId'];
          let params = {};
          if (excludedName.length > 0) {
            params['name!'] = excludedName.join(', ');
          }
          this.service.getTypeHeadSearch(this.fields.url.concat(this.service.toQueryParams(params) + '&fields=name,id')).subscribe((result) => {
            this.options = this.options.filter(o => result.results.some(({ id, name }) => o.id === id && o.name === o.name));
          });
        }
      }
      if (this.fields.key === 'midrollIndex') {
        if (this.form['_parent']['Midroll']) {
          const excludedName = this.form['_parent']['Midroll'];
          if (excludedName.length > 0) {
            if (excludedName.includes("0")) {
              this.options = [];
            } else {
              let params = {};
              if (excludedName.length > 0) {
                params['index__in!'] = excludedName.join(',');
                if (!params['index__in!'].includes('0')) {
                  params['index__in!'] = params['index__in!'].concat(',0');
                }
              }
              this.service.getTypeHeadSearch(this.fields.url.concat(this.service.toQueryParams(params) + '&fields=name,id')).subscribe((result) => {
                this.options = this.options.filter(o => result.results.some(({ id, name }) => o.id === id && o.name === o.name));
              });
            }
          } else {
            let params = {};
            this.service.getTypeHeadSearch(this.fields.url.concat(this.service.toQueryParams(params) + '&fields=name,id')).subscribe((result) => {
              this.options = this.options.filter(o => result.results.some(({ id, name }) => o.id !== id));
            });
          }
        }
      }
    }
  }


  getValue() {
    if (this.valueDropDown && this.valueDropDown['name']) {
      return this.valueDropDown['name'];
    } else {
      return this.fields.placeHolder;
    }
  }

  getData(params = {}) {
    if (this.next == null) {
      return;
    }
    params['start'] = this.next;
    if(this.searchText) {
      params['search'] = this.searchText;
    }
    this.service.getTypeHeadSearch(this.fields.url.concat(this.service.toQueryParams(params))).subscribe((result) => {
      this.options = this.options.concat(result.results);
    });

    this.service.getBaseURL(this.fields.url + this.service.toQueryParams(params)).subscribe(result => {
      if (result['previous'] == null) {
        this.options = result['results'];
      } else {
        this.options = this.options.concat(result['results']);
      }
      if (result['next'] !== null) {
        this.next += 10;
      } else {
        this.next = null;
      }
    }, (error: HttpErrorResponse) => {
      if (error.status === 400) {
        this.options = [];
        this.next = null;
      }
    });
  }

  search(search) {
    this.searchText = search;
    if (this.fields.url) {
      this.getData();
    }
  }

  setValue(value) {
    if (value !== this.valueDropDown){
      this.valueDropDown = value;
      this.form.controls[this.fields.key].setValue(value);
    }
    this.show = !this.show;
  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('typehead-dropdown-scroller');
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight) === (obj.scrollHeight - obj.offsetHeight)) {
      this.getData();
    }
  }

}
