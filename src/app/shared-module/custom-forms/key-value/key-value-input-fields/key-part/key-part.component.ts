import { Component, Input, HostListener, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import * as uuid from 'uuid';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-key-part',
  templateUrl: './key-part.component.html',
  styleUrls: ['./key-part.component.scss']
})
export class KeyPartComponent {
  @Input() fields: any;
  @Input() form: FormGroup;
  @ViewChild('dropDown', { static: false }) dropDown: ElementRef;
  show = false;
  options: any;

  valueDropDown: {};
  searchText: string = '';
  @Output() keyChange = new EventEmitter();
  disableForm = false;
  fetchDropdOwnData = false;
  next = 0;
  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    this.getData();
    if (this.fields.key === 'key') {
      const id = uuid.v4();
      this.form.controls[this.fields.key]['id'] = id;
      this.form.controls[this.fields.key]['metaData'] = { 'id': id, 'excludedKey': [], 'includedKey': [] };
      let value = this.form.controls[this.fields.key].value;
      if (value && Object.entries(value).length !== 0) {
        this.form.controls[this.fields.key]['metaData'].includedKey.push(value.id);
      }

      this.keyChange.emit([value, this.form]);     
    }
    this.search('');
    if (this.form.controls[this.fields.key].value) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
    }

    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (this.form.status === 'DISABLED') {
        this.disableForm = true;
        this.valueDropDown = '';
      } else {
        this.disableForm = false;
      }
      this.valueDropDown =  val ? val : '';
    });
    this.cdr.detectChanges();
  }

  @HostListener('document:mousedown', ['$event'])
  onGlobalClick(event): void {
    if (this.dropDown && !this.dropDown.nativeElement.contains(event.target)) {
      this.show = false;
    } else {
      if (this.fields.key === "key") {
        if(!this.show) {
          this.fetchDropdOwnData = false;
        }
        if (this.form.controls[this.fields.key]['metaData']) {
          const excludedKey = this.form.controls[this.fields.key]['metaData'].excludedKey;
          let params = {};
          if (excludedKey) {
            params['id__in!'] = excludedKey.join(', ');

          }
          this.service.getTypeHeadSearch(this.fields.url.concat(this.service.toQueryParams(params) + '&fields=name,id')).subscribe((result) => {
            this.fetchDropdOwnData = true;
            this.options = this.options.filter(o => result.results.some(({ id, name }) => o.id === id && o.name === o.name));
            //pushing the removed item
            result.results.filter(o => {
              let found = false;
              this.options.map(el => { if (o.id === el.id) { found = true; } });
              if (!found) { this.options.push(o); }
            });
          });
        }
      }
    }
  }


  getValue() {
    if (this.valueDropDown) {
      return this.valueDropDown['name'];
    } else {
      return this.fields.placeHolder;
    }
  }

  getData(params = {}) {
    // if (this.next == null) {
    //   return;
    // }
  //  params['start'] = this.next;
    if (this.searchText) {
      params['search'] = this.searchText;
    }
    this.service.getTypeHeadSearch(this.fields.url.concat(this.service.toQueryParams(params))).subscribe((result) => {
      this.fetchDropdOwnData = true;
      this.options = result.results;
    //   if (result['previous'] == null) {
    //     this.options = result['results'];
    //   } else {
    //     this.options = this.options.concat(result['results']);
    //   }
    //   this.options.filter(el => {
    //     if (el.id === this.valueDropDown['id']) {
    //       this.valueDropDown = el;
    //     }
    //   });
    //   if (result['next'] !== null) {
    //     this.next += 10;
    //   } else {
    //     this.next = null;
    //   }
    // }, (error: HttpErrorResponse) => {
    //   if (error.status === 400) {
    //     this.options = [];
    //     this.next = null;
    //   }
    });
  }

  search(search) {
    this.searchText = search;
  //  this.next = 0;
   // this.getData();
   if (this.form.controls[this.fields.key]['metaData']) {
    const excludedKey = this.form.controls[this.fields.key]['metaData'].excludedKey;
    let params = {};
    if (excludedKey) {
      params['id__in!'] = excludedKey.join(', ');

    }
    params['search'] = this.searchText;
    this.service.getTypeHeadSearch(this.fields.url.concat(this.service.toQueryParams(params) + '&fields=name,id')).subscribe((result) => {
      this.fetchDropdOwnData = true;
      this.options = this.options.filter(o => result.results.some(({ id, name }) => o.id === id && o.name === o.name));
      //pushing the removed item
      result.results.filter(o => {
        let found = false;
        this.options.map(el => { if (o.id === el.id) { found = true; } });
        if (!found) { this.options.push(o); }
      });
    });
  }
  }

  setValue(value) {
    if (this.fields.key === 'key') {
      if(this.form['key']) {
        const oldKey = this.form['key'].newKey;
        this.form['key'].newKey = value.id;
        this.form['key'].oldKey = oldKey;
      }
      this.keyChange.emit([value, this.form]);
      this.valueDropDown = value;
      this.form.controls[this.fields.key].setValue(value);
    }
    this.show = !this.show;
  }

  @HostListener('scroll') scroll() {
    let obj = document.getElementById('typehead-dropdown-scroller');
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight) === (obj.scrollHeight - obj.offsetHeight)) {
    //  this.getData();
    }
  }

  isSelect(opt) {
    if (this.valueDropDown && opt.id === this.valueDropDown['id']) {
      return true;
    }
    return false;
  }
}