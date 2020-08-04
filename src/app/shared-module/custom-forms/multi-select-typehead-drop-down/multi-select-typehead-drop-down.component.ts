import { Component, AfterViewInit, Input, ViewChild, ElementRef, HostListener, ChangeDetectorRef } from '@angular/core';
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
  @ViewChild('dropDown', {static: false}) dropDown: ElementRef;
  show = false;
  options: any;
  searchText: string = '';

  valueDropDown = [];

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
    const params = {};
    if (this.searchText) {
      params['search'] = this.searchText;
    }
    if (ids.length > 0) {
      params['id__not'] = ids;
    }
    this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(params)).subscribe((result) => {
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
    if (id) {
      const index = this.valueDropDown.findIndex(v => v.id === id);
      if(index > -1) {
        return true;
      }
    }
    return false;
  }

  delete(id) {
    let val = [];
    if(this.form.controls[this.fields.key].value) {
      val = this.form.controls[this.fields.key].value;
    }
    const index = val.findIndex(v => v.id === id);
    val.splice(index, 1);
    this.updateValue(val);
  }

}
