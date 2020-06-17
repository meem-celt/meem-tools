import { Component, AfterViewInit, Input, ViewChild, ElementRef, HostListener, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { el } from 'date-fns/locale';
import { TagContentType } from '@angular/compiler';

@Component({
  selector: 'app-multi-select-typehead-drop-down',
  templateUrl: './multi-select-typehead-drop-down.component.html',
  styleUrls: ['./multi-select-typehead-drop-down.component.scss']
})
export class MultiSelectTypeheadDropDownComponent implements AfterViewInit {

  @Input() fields: any;
  @Input() form: FormGroup;
  @Output() valueChange = new EventEmitter();
  @ViewChild('dropDown', { static: false }) dropDown: ElementRef;
  show = false;
  options;
  searchText: string = '';

  valueDropDown = [];
  data;
  params = {};
  isMetaDataId = false;
  metaData = [];
  @Output() dayChange = new EventEmitter();
  @Output() dayRemove = new EventEmitter();
  dropDownOpen = false;
  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    this.getData();
    if (this.form.controls[this.fields.key].value) {
      if (this.fields.key !== 'podPositions' && this.fields.key !== 'days') {
        this.valueDropDown = this.form.controls[this.fields.key].value;
      }
    }
    this.form.controls[this.fields.key].valueChanges.subscribe((result) => {
      this.valueDropDown = result;
    });
    this.cdr.detectChanges();
  }

  @HostListener('document:mousedown', ['$event'])
  onGlobalClick(event): void {
    if (this.dropDown && !this.dropDown.nativeElement.contains(event.target)) {
      this.show = false;
    } else {
      if (this.fields.key !== "values") {
        if (this.fields && this.fields.metaData && this.fields.metaData.filterName && this.fields.metaData.param) {
          let excludeValues = [];
          if (this.fields.metaData.filterName === this.fields.key) {
            excludeValues = this.fields.metaData.excludeControlValues;
            if (this.fields.metaData.excludeControlValues.length >= 0) {
              let param = this.fields.metaData.param.concat('__in!');
              this.params[param] = this.fields.metaData.excludeControlValues.join(',');
            }
          }

          this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(this.params)).subscribe((result) => {
            this.options = this.options.filter(o => result.results.some(({ id, name }) => o.id === id && o.name === o.name));
            //pushing the removed item
            result.results.filter(o => {
              let found = false;
              this.options.map(el => { if (o.id === el.id) { found = true; } });
              if (!found) { this.options.push(o); }
            });
          });
        }
      } else {
        if (this.form && this.form['key']) {
          if (this.form['key']['newKey'] !== this.form['key']['oldKey']) {
            this.params['key_id'] = this.form['key']['newKey'];
            this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(this.params)).subscribe((result) => {
              if (typeof (this.options) === 'object') {
                result.results.forEach(element => {
                  let exist = this.options.findIndex(o => o.id === element.id);
                  if (exist < -1) {
                    this.options.push(element);
                  }
                });
              }
              else {
                this.options = result.results;
              }
            });
          }
        }
        console.log(this.options)
      }
    }
  }

  getValue() {
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      if (!this.valueDropDown) {
        this.valueDropDown = this.form.controls[this.fields.key].value;
      }
      return this.valueDropDown['name'];
    } else {
      return this.fields.placeHolder;
    }
  }

  getData() {
    const ids = this.valueDropDown.map((element) => {
      return element['id'];
    })
    if (this.searchText) {
      this.params['search'] = this.searchText;
    }
    if (this.fields.key !== "values") {
      // if (ids.length > 0) {
      //   this.params['id__not'] = ids;
      // }
      if (this.fields && this.fields.metaData) {
        let values = [];
        if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
          if ((this.form.controls[this.fields.key].value instanceof Object)) {
            this.form.controls[this.fields.key].value.forEach(element => {
              if (this.fields && this.fields.metaData && this.fields.metaData.param) {
                if (element[this.fields.metaData.param]) {
                  const id = !element[this.fields.metaData.param] ? element.id : element[this.fields.metaData.param];
                  this.isMetaDataId = false;
                  values.push(id);
                } else {
                  const id = element.id;
                  this.metaData.push(id);
                  this.isMetaDataId = true;
                }
              }
            });
          }
        }
        if (this.fields && this.fields.metaData && this.fields.metaData.param) {
          if (this.fields.metaData.filterName === this.fields.key) {
            this.data = {
              'filterName': this.fields.key,
              'includeControlValues': values
            };
            this.valueChange.emit(this.data);
            const finalExculdedValues = this.fields.metaData.excludeControlValues;
            if (this.fields.metaData.param) {
              if (finalExculdedValues.length >= 0) {
                let param = this.fields.metaData.param.concat('__in!');
                this.params[param] = finalExculdedValues.join(',');
              }
            }
          }
        }
      }
    } else {
      if (this.form.controls['key'] && this.form.controls['key'].value && this.form.controls['key'].value != '') {
        this.params['key_id'] = this.form.controls['key'].value.id;
        this.form['key'] = { 'newKey': this.form.controls['key'].value.id, 'oldKey': this.form.controls['key'].value.id };
      } else {
        // if no key is selected, value dropdown is empty
        this.params['key_id'] = 'none';
      }
    }
    this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(this.params)).subscribe((result) => {
      this.options = result.results;
      if (this.isMetaDataId && this.data) {
        let filterIdsArr = [];
        this.metaData.map(id => {
          let res = result.results.find(o => o.id === id);
          filterIdsArr.push(res[this.fields.metaData.param]);
        });
        this.data.includeControlValues = filterIdsArr;
        this.data.existingValue = 'true';
        this.isMetaDataId = false;
        this.valueChange.emit(this.data);
      } else {
        // console.log(this.fields.metaData)
      }
      if (this.fields.key === 'podPositions') {
        const values = this.form.controls[this.fields.key].value;
        if (values) {
          values.map(val => {
            let item = this.options.find(o => o.id === val.id);
            let itemExist = this.valueDropDown.find(o => o.id === item.id);
            if (!itemExist) {
              this.valueDropDown.push(item);
            }
            this.form.controls[this.fields.key].setValue(this.valueDropDown);
          });
        }
      }
      if(this.fields.key === 'days') {
        const values = this.form.controls[this.fields.key].value;
        if (values) {
          values.map(val => {
            let item = this.options.find(o => o.name === val.name);
            let itemExist = this.valueDropDown.find(o => o.name === item.name);
            if (!itemExist) {
              this.valueDropDown.push(item);
            }
            this.form.controls[this.fields.key].setValue(this.valueDropDown);
          });
        }
      }
    });
  }

  search(search) {
    this.searchText = search;
    if (!this.searchText) {
      this.params['search'] = '';
    }
    this.getData();
  }

  updateValue(val) {
    this.form.controls[this.fields.key].setValue(val);
    this.getData();
  }

  setValue(value) {
    const index = this.valueDropDown.findIndex(v => v.id === value.id);
    if (index > -1) {
      return;
    }
    let val = [];
    if (this.form.controls[this.fields.key].value) {
      val = this.form.controls[this.fields.key].value;
    }
    this.dayChange.emit(value);
    val.push(value);
    this.updateValue(val);
  }

  isSelect(id) {
    const index = this.valueDropDown.findIndex(v => v.id === id);
    if (index > -1) {
      return true;
    }
    return false;
  }

  delete(id) {
    let val = [];
    if (this.form.controls[this.fields.key].value) {
      val = this.form.controls[this.fields.key].value;
    }
    const index = val.findIndex(v => v.id === id);
    if (this.fields.metaData.param in val[index]) {
      let excludedata = { 'filterName': this.fields.key, 'excludeControlValues': [val[index][this.fields.metaData.param]] };
      this.valueChange.emit(excludedata);
    } else {
      let excludedata = { 'filterName': this.fields.key, 'excludeControlValues': [id] };
      this.valueChange.emit(excludedata);
    }
    if(this.fields.key === 'days') {
      const item = val.filter(o => o.id === id);
      this.dayRemove.emit(item[0].name);
    }
    val.splice(index, 1);
    this.updateValue(val);
  }

  refreshDropdownData() {
    this.show = false;
    this.search(' ');
  }
}
