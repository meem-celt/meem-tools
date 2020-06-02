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
      if (!val && (this.fields.key === 'startTime' || this.fields.key === 'endTime' || this.fields.key === 'midrollIndex' || this.fields.key === 'positionName')) {
        this.valueDropDown = '';
      }

      if(this.form.status === 'DISABLED') {
        this.disableForm = true;
        this.valueDropDown = '';
      } else {
        this.disableForm = false;
      }
      
      if(this.fields.key === 'positionName'){
        const positionSelected = this.valueDropDown['name'];
        this.form['positionSelected'] = positionSelected;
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
    }
  }

  getValue() {
    if(this.fields.key === 'midrollIndex'  && this.form['positionSelected'] && this.form['positionSelected'] !== 'MIDROLL') {
      this.valueDropDown = {'index':0, 'name': 'Any'};
      this.form.controls[this.fields.key].setValue((this.valueDropDown['index']).toString());
      this.disableForm = true;
    } else if (this.fields.key === 'midrollIndex'  && this.form['positionSelected'] === 'MIDROLL') {
      this.disableForm = false;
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
    }
   
    if(this.fields.key === 'midrollIndex'){
      this.valueDropDown = value;
      this.form.controls[this.fields.key].setValue((value.index).toString());
    } else {
      this.valueDropDown = value;
      this.form.controls[this.fields.key].setValue(value.name);
    }

    this.show = !this.show;
  }

}
