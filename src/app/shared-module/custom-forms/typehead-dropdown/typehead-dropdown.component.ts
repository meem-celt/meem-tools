import { Component, Input, HostListener, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { FormGroup }        from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-typehead-dropdown',
  templateUrl: './typehead-dropdown.component.html',
  styleUrls: ['./typehead-dropdown.component.scss']
})
export class TypeheadDropdownComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @ViewChild('dropDown', {static: false}) dropDown: ElementRef;
  show = false;
  options: any;

  valueDropDown: {};
  searchText: string = '';

  constructor(private service: ApiService) {
  }

  ngAfterViewInit() {
    this.search('');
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
      // return this.form.controls[this.fields.key].reset();
      return this.fields.placeHolder;
    }
  }

  getData() {
    let  params = {};
    if(this.searchText) {
      params['search'] = this.searchText;
    }
    this.service.getTypeHeadSearch(this.fields.url).subscribe((result) => {
      this.options = result.results;
      const val = this.form.controls[this.fields.key].value;
      // console.log(this.options.filter((obj) => obj.id === val));
      if(val) {
        this.valueDropDown = {
          'id': val,
          'name': this.options.filter((obj) => obj.id === val)[0].name
        }
      }
    });
  }

  search(search) {
    this.searchText = search;
    this.getData();
  }

  setValue(value) {
    this.valueDropDown = value;
    this.form.controls[this.fields.key].setValue(value.id);
    this.show = !this.show;
  }

}
