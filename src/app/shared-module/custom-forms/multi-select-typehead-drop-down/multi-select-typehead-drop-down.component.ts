import { Component, AfterViewInit, Input, ViewChild, ElementRef, HostListener, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { element } from 'protractor';

@Component({
  selector: 'app-multi-select-typehead-drop-down',
  templateUrl: './multi-select-typehead-drop-down.component.html',
  styleUrls: ['./multi-select-typehead-drop-down.component.scss']
})
export class MultiSelectTypeheadDropDownComponent implements AfterViewInit {

  @Input() fields: any;
  @Input() form: FormGroup;
  @Output() valueChange = new EventEmitter();
  @ViewChild('dropDown', {static: false}) dropDown: ElementRef;
  show = false;
  options;
  searchText: string = '';
  
  valueDropDown = [];
  data;
  params = {};
  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    this.getData();
    if (this.form.controls[this.fields.key].value) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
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
            if (this.fields.metaData.excludeControlValues.length > 0) {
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
        if(this.form && this.form['key']) {
          if(this.form['key']['newKey'] !== this.form['key']['oldKey']){
            this.params['key_id'] = this.form['key']['newKey'];
            this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(this.params) + '&fields=id,name').subscribe((result) => {
              if(typeof(this.options) === 'object') {
                result.results.forEach(element => {
                  if(!this.options.includes(element)){
                    this.options.push(element);
                  }
                });
                this.options = this.options.filter(o => result.results.some(({ id, name }) => o.id === id && o.name === o.name)); 
              } else {
                this.options = result.results;
              }
            });
          } else {
            if(typeof(this.options) === 'undefined') {
              this.params['key_id'] = this.form['key']['newKey'];
              this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(this.params) + '&fields=id,name').subscribe((result) => {
                this.options = result.results;
              });
            }
          }
        }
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
  
    if(this.fields.key !== "values") {
      if (ids.length > 0) {
        this.params['id__not'] = ids;
      }
      if (this.fields && this.fields.metaData) {
        let values = [];
        if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
          this.form.controls[this.fields.key].value.forEach(element => {
            if(this.fields && this.fields.metaData && this.fields.metaData.param){
              const id = !element[this.fields.metaData.param] ? element.id : element[this.fields.metaData.param];
              values.push(id);
            }
          });
        }
        if(this.fields && this.fields.metaData && this.fields.metaData.param){
          if (this.fields.metaData.filterName === this.fields.key) {
            this.data = {
              'filterName': this.fields.key,
              'includeControlValues': values
            };
            this.valueChange.emit(this.data);
            const finalExculdedValues = this.fields.metaData.excludeControlValues;
            if(this.fields.metaData.param){
              if(finalExculdedValues.length > 0) {
                let param = this.fields.metaData.param.concat('__in!');
                this.params[param] = finalExculdedValues.join(',');
              }
            }
          }
        }
      }
    } else {
      if(this.form.controls['key'] && this.form.controls['key'].value && this.form.controls['key'].value != ''){
        this.params['key_id'] = this.form.controls['key'].value.id;
        this.form['key'] = {'newKey':this.form.controls['key'].value.id, 'oldKey': this.form.controls['key'].value.id};
      } else {
        // if no key is selected, value dropdown is empty
        this.params['key_id'] = 'none';
      }
    }
    this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(this.params)).subscribe((result) => {
      this.options = result.results;
    });
  }

  search(search) {
    this.searchText = search;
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
    if(this.form.controls[this.fields.key].value) {
      val = this.form.controls[this.fields.key].value;
    }
    val.push(value);
    this.updateValue(val);
  }

  isSelect(id) {
    const index = this.valueDropDown.findIndex(v => v.id === id);
    if(index > -1) {
      return true;
    }
    return false;
  }

  delete(id) {
    let val = [];
    if(this.form.controls[this.fields.key].value) {
      val = this.form.controls[this.fields.key].value;
    }
    let excludedata = {'filterName':this.fields.key,'excludeControlValues':[id]};
    this.valueChange.emit(excludedata);
    const index = val.findIndex(v => v.id === id);
    val.splice(index, 1);
    this.updateValue(val);
  }
}
