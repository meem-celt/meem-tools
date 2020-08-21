import { Component, Input, AfterViewInit, ChangeDetectorRef, SimpleChanges } from '@angular/core';
import { FormGroup }        from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-multi-select-checkbox-dropdown-small-db',
  templateUrl: './multi-select-checkbox-dropdown-small.component.html',
  styleUrls: ['./multi-select-checkbox-dropdown-small.component.scss']
})
export class MultiSelectCheckboxDropdownSmallComponent implements AfterViewInit {

  @Input() fields: any;
  @Input() form: FormGroup;

  data: any;
  options: any[];
  firstOption: Options;
  maxCheckAble: number;
  constructor(private service: ApiService, private cdr: ChangeDetectorRef) { }

  ngOnChanges(changes: SimpleChanges) {
    this.firstOption = changes.fields.currentValue.options;
    this.maxCheckAble = changes.fields.currentValue.maxCheckAble;
    this.getData();
  }

  ngAfterViewInit() {
    // this.form.controls[this.fields.key].setValue([{'id': 0, 'name': 'All'}]);
    this.firstOption = this.fields.options;
    this.maxCheckAble = this.fields.maxCheckAble;
    this.getData();
  }

  getData(params = {}) {
    if (this.fields.url) {
      params['limit'] = 20;
      this.service.getTypeHeadSearch(this.fields.url.concat(this.service.toQueryParams(params))).subscribe((result) => {
        this.options = result.results;
        if (this.firstOption) {
          this.options.splice(0, 0, this.firstOption);
        }
      });
    } else {
      this.isChecked(0);
      let currentYear = new Date().getFullYear();
      this.options = [];
      if (this.fields.key === 'year-bar') {
        for (let i = 11; i <= 15; i++) {
          this.options.push({ 'id': i, 'name': String(currentYear - i + 10), 'value': currentYear - i + 10 });        
        }
      } else {
        for (let i = 1; i <= 5; i++) {
          this.options.push({ 'id': i, 'name': String(currentYear - i), 'value': currentYear - i });        
        }
      }
      this.options.splice(0, 0, this.firstOption);
      this.cdr.detectChanges();
    }
  }

  search(text) {
    this.getData({'search': text});
  }

  isChecked(id) {
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value.length <= this.maxCheckAble) {
      const data = this.form.controls[this.fields.key].value;
      if(data.findIndex(x => x.id === id) !== -1) {
        return true;
      }
      return false;
    }
  }

  setValue(opt: Options) {
    let data: Options[] = [];
    if (this.form.controls[this.fields.key].value.length <= this.maxCheckAble) {
      if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
        data = this.form.controls[this.fields.key].value;
      }
      let index = data.findIndex(x => x.id === opt.id);
      if(index === -1) {
        data.push(opt);
      } else {
        data.splice(index, 1);
      }
      this.form.controls[this.fields.key].setValue(data);
    }
  }
}

export class Options {
  id: number;
  name: string;
}