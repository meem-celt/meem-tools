import { Component, Input, HostListener, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import * as uuid from 'uuid';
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
  options: any;

  valueDropDown: {};
  searchText: string = '';
  @Output() keyChange = new EventEmitter();
  disableForm = false;

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) {
  }


  ngOnInit() {

  }

  ngAfterViewInit() {
    if (this.fields.key === 'key') {
      const id = uuid.v4();
      this.form.controls[this.fields.key]['id'] = id;
      this.form.controls[this.fields.key]['metaData'] = { 'id': id, 'excludedKey': [], 'includedKey': [] };
      let value = this.form.controls[this.fields.key].value;
      if (Object.entries(value).length !== 0) {
        this.form.controls[this.fields.key]['metaData'].includedKey.push(value.id);
      }
      this.keyChange.emit([value, this.form]);
    }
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
    if (this.form.controls[this.fields.key].value.hasOwnProperty("id")
      && this.form.controls[this.fields.key].value.hasOwnProperty("name")) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
    } else {
      if (this.dropDown) {
        this.valueDropDown = { 'name': this.form.controls[this.fields.key].value };
      }
    }
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (!val && (this.fields.key === 'startTime' || this.fields.key === 'endTime' || this.fields.key === 'midrollIndex' || this.fields.key === 'positionType')) {
        this.valueDropDown = '';
      }
      if (this.form.status === 'DISABLED') {
        this.disableForm = true;
        this.valueDropDown = '';
      } else {
        this.disableForm = false;
      }

      if (this.fields.key === 'positionType') {
        const positionSelected = this.valueDropDown['name'];
        this.form['positionSelected'] = positionSelected;
        if (!this.form['_parent']['positionSelectedId']) {
          this.form['_parent']['positionSelectedId'] = [this.valueDropDown['name']];
        } else {
          if (!this.form['_parent']['positionSelectedId'].includes(this.valueDropDown['name'])) {
            this.form['_parent']['positionSelectedId'].push(this.valueDropDown['name']);
          }
        }
      }
    });
    this.cdr.detectChanges();
  }

  @HostListener('document:mousedown', ['$event'])
  onGlobalClick(event): void {
    if (this.dropDown && !this.dropDown.nativeElement.contains(event.target)) {
      this.show = false;
    } else {
      if (this.fields.key === "key") {
        if (this.form.controls[this.fields.key]['metaData']) {
          const excludedKey = this.form.controls[this.fields.key]['metaData'].excludedKey;
          let params = {};
          if (excludedKey) {
            params['keyId__in!'] = excludedKey.join(', ');

          }
          this.service.getTypeHeadSearch(this.fields.url.concat(this.service.toQueryParams(params) + '&fields=name,id')).subscribe((result) => {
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
      if (this.fields.key === 'midrollIndex' && this.form.value.positionType.name === "MIDROLL") {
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
    if (this.fields.key === 'midrollIndex' && this.form['positionSelected'] && this.form['positionSelected'] !== 'MIDROLL') {
      this.valueDropDown = { 'index': 0, 'name': 'Any' };
      this.form.controls[this.fields.key].setValue((this.valueDropDown['index']).toString());
      this.disableForm = true;
    } else if (this.fields.key === 'midrollIndex' && this.form['positionSelected'] === 'MIDROLL') {
      this.disableForm = false;
      if (!this.form['_parent']['Midroll']) {
        if (this.form.value.midrollIndex) {
          this.form['_parent']['Midroll'] = [this.form.value.midrollIndex];
        }
      } else {
        if (this.form.value.midrollIndex && !this.form['_parent']['Midroll'].includes(this.form.value.midrollIndex)) {
          this.form['_parent']['Midroll'].push(this.form.value.midrollIndex);
        }
      }

    }

    if (this.valueDropDown) {
      return this.valueDropDown['name'];
    } else {
      return this.fields.placeHolder;
    }
  }

  getData() {
    let params = {};
    if (this.searchText) {
      params['search'] = this.searchText;
    }
    this.service.getTypeHeadSearch(this.fields.url.concat(this.service.toQueryParams(params))).subscribe((result) => {
      this.options = result.results;
      if (this.fields.key === 'midrollIndex') {
        if (this.options) {
          let obj = this.options.find(o => o.index.toString() === this.valueDropDown['name']);
          if (obj) {
            this.valueDropDown['name'] = obj.name;
          }
        }
      }
    });
  }

  search(search) {
    this.searchText = search;
    this.getData();
  }

  setValue(value) {
    if (this.fields.key === 'key') {
      const oldKey = this.form['key'].newKey;
      this.form['key'].newKey = value.id;
      this.form['key'].oldKey = oldKey;
      this.keyChange.emit([value, this.form]);
      this.valueDropDown = value;
      this.form.controls[this.fields.key].setValue(value);
    }
    else if (this.fields.key === 'midrollIndex') {
      this.valueDropDown = value;
      this.form.controls[this.fields.key].setValue((value.index).toString());
      if (this.form['_parent']['Midroll'] && !this.form['_parent']['Midroll'].includes(value.index.toString())) {
        this.form['_parent']['Midroll'].push(value.index.toString());
      }
    }
    else if (this.fields.key === 'timeUnit' || this.fields.key === 'time' || this.fields.key === 'startTime' || this.fields.key === 'endTime') {
      this.valueDropDown = value;
      this.form.controls[this.fields.key].setValue(value.name);
    }
    else {
      this.valueDropDown = value;
      this.form.controls[this.fields.key].setValue(value);
    }
    this.show = !this.show;
  }

  refreshDropdownData() {
    this.show = false;
    this.search(' ');
  }

}
