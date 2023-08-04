import { Component, Input, HostListener, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-video-position-select-pod',
  templateUrl: './video-position-select-pod.component.html',
  styleUrls: ['./video-position-select-pod.component.scss']
})
export class VideoPositionSelectPodComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @ViewChild('dropDown', { static: false }) dropDown: ElementRef;
  show = false;
  options: any;

  valueDropDown: {};
  searchText: string = '';
  @Output() keyChange = new EventEmitter();
  disableForm = false;
  fetchDropdOwnData = false;
  update = false;

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    this.getData();
    if (this.fields.key === 'positionType' && this.form.controls[this.fields.key].value) {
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
    if (this.fields.key === 'midrollIndex') {
      if (this.form['positionSelected'] === 'MIDROLL') {
        if (this.form.value.midrollIndex && !this.form['_parent']['Midroll']) {
          this.form['_parent']['Midroll'] = [this.form.value.midrollIndex];
        } else {
          if (this.form.value.midrollIndex && !this.form['_parent']['Midroll'].includes(this.form.value.midrollIndex)) {
            this.form['_parent']['Midroll'].push(this.form.value.midrollIndex);
          }
        }
      }
      this.form.controls['positionType'].valueChanges.subscribe(() => {
        this.getData();
      });
    }

    this.search('');
    if (this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value.hasOwnProperty("id")
      && this.form.controls[this.fields.key].value.hasOwnProperty("name")) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
    }
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (this.form.status === 'DISABLED') {
        this.disableForm = true;
        this.valueDropDown = '';
      } else {
        this.disableForm = false;
      }

      if (this.fields.key === 'positionType') {
        if(val) {
          const positionSelected = this.valueDropDown['name'];
          this.form['positionSelected'] = positionSelected;
          if (!this.form['_parent']['positionSelectedId']) {
            this.form['_parent']['positionSelectedId'] = [this.valueDropDown['name']];
          } else {
            if (!this.form['_parent']['positionSelectedId'].includes(this.valueDropDown['name'])) {
              this.form['_parent']['positionSelectedId'].push(this.valueDropDown['name']);
            }
          }
        } else{
          this.valueDropDown = '';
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
      if (!this.show) {
        this.fetchDropdOwnData = false;
      }
      if (this.fields.key === 'positionType') {
        if (this.form['_parent']['positionSelectedId']) {
          const excludedName = this.form['_parent']['positionSelectedId'];
          let params = {};
          this.service.getTypeHeadSearch(this.fields.url.concat(this.service.toQueryParams(params) + '&fields=name,id')).subscribe((result) => {
            this.options = this.options.filter(o => result.results.some(({ id, name }) => o.id === id && o.name === o.name));
            this.fetchDropdOwnData = true;
            this.cdr.detectChanges();
          });
        }
      }
      if (this.fields.key === 'midrollIndex') {
        if (this.form['_parent']['Midroll']) {
          const excludedName = this.form['_parent']['Midroll'];
          let params = {};
          this.service.getTypeHeadSearch(this.fields.url.concat(this.service.toQueryParams(params) + '&fields=name,id')).subscribe((result) => {
            this.options = this.options.filter(o => result.results.some(({ id, name }) => o.id === id && o.name === o.name));
            this.fetchDropdOwnData = true;
            this.cdr.detectChanges();
          });
        }
      }
    }
  }


  getValue() {
    if(this.valueDropDown) {
      if (this.fields.key === 'midrollIndex' && this.form['positionSelected'] && this.form['positionSelected'] !== 'MIDROLL') {
        this.valueDropDown = { 'index': 0, 'name': 'Any' };
        this.form.controls[this.fields.key].setValue((this.valueDropDown['index']).toString());
        this.disableForm = true;
      } else if (this.fields.key === 'midrollIndex' && this.form['positionSelected'] === 'MIDROLL') {
        this.disableForm = false;
        if(!this.form.controls[this.fields.key].value) {
          this.valueDropDown = '';
        }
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
      this.fetchDropdOwnData = true;
      if (this.fields.key === 'midrollIndex') {
        if(!this.form['positionSelected']) {
          this.valueDropDown = { 'index': 0, 'name': 'Any' };
          this.form.controls[this.fields.key].setValue(parseInt("0"));
          this.disableForm = true;
        }
        if (this.options) {
          if (typeof this.form.controls[this.fields.key].value === "string") {
            this.form.controls[this.fields.key].setValue(parseInt(this.form.controls[this.fields.key].value));
          }
          let obj = this.options.find(o => o.index === this.form.controls[this.fields.key].value);
          if (obj) {
            if (!this.valueDropDown) {
              this.valueDropDown = { 'name': obj.name };
            } else {
              this.valueDropDown['name'] = obj.name;
            }
          }
        }
      }
      this.cdr.detectChanges();
    });
  }

  search(search) {
    this.searchText = search;
    this.getData();
  }

  setValue(value) {
    if (this.fields.key === 'midrollIndex') {
      this.valueDropDown = value;
      this.form.controls[this.fields.key].setValue((value.index).toString());
      if (this.form['_parent']['Midroll'] && !this.form['_parent']['Midroll'].includes(value.index.toString())) {
        this.form['_parent']['Midroll'].push(value.index.toString());
      }
    } else {
      this.valueDropDown = value;
      this.form.controls[this.fields.key].setValue(value);
    }
    this.show = !this.show;
  }

  @HostListener('scroll') scroll() {
    let obj = document.getElementById('typehead-dropdown-scroller');
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight / (obj.scrollHeight - obj.offsetHeight)) * 100 > 97) {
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