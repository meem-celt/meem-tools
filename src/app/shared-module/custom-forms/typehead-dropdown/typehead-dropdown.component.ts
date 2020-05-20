import { Component, Input, HostListener, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { FormGroup }        from '@angular/forms';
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
  @ViewChild('dropDown', {static: false}) dropDown: ElementRef;
  show = false;
  options: any;

  valueDropDown: {};
  searchText: string = '';
  @Output() keyChange = new EventEmitter();

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) {
  }


  ngOnInit() {
    if(this.fields.key === 'key') {
      const id = uuid.v4();
      this.form.controls[this.fields.key]['id'] = id;
      this.form.controls[this.fields.key]['metaData'] = {'id':id,'excludedKey':[],'includedKey': []}
      let value = this.form.controls[this.fields.key].value;
      let x = [value,this.fields,this.form];
      this.keyChange.emit(x);
    }
  }

  ngAfterViewInit() {
    this.search('');
    if (this.form.controls[this.fields.key].value.hasOwnProperty("id")
      && this.form.controls[this.fields.key].value.hasOwnProperty("name")) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
    } else {
      if (this.dropDown) {
        this.valueDropDown = {'name' :this.form.controls[this.fields.key].value};
      }
    }
    this.cdr.detectChanges();
  }

  @HostListener('document:mousedown', ['$event'])
  onGlobalClick(event): void {
    if (this.dropDown && !this.dropDown.nativeElement.contains(event.target)) {
      this.show = false;
    } else{
      if (this.fields.key === "key") {
        const excludedKey = this.form.controls[this.fields.key]['metaData'].excludedKey;
        let params = {};
        if(excludedKey){
          params['keyId__in!'] = excludedKey.join(', ');
          
        }
        this.service.getTypeHeadSearch(this.fields.url.concat(this.service.toQueryParams(params) + '&fields=name,id')).subscribe((result) => {
          this.options = this.options.filter(o => result.results.some(({ id, name }) => o.id === id && o.name === o.name));
        });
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

  getData() {
    let  params = {};
    if(this.searchText) {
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
    let x = [ value,this.fields,this.form]
    this.keyChange.emit(x);
    this.valueDropDown = value;
    this.form.controls[this.fields.key].setValue(value);
    this.show = !this.show;
  }

}
