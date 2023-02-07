import { Component, OnInit, AfterViewInit, Input, ChangeDetectorRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-multi-select-checkbox-options',
  templateUrl: './multi-select-checkbox-options.component.html',
  styleUrls: ['./multi-select-checkbox-options.component.scss']
})
export class MultiSelectCheckboxOptionsComponent implements AfterViewInit {

  @Input() fields: any;
  @Input() form: UntypedFormGroup;

  data: any;
  options: any[];
  firstOption: Options;
  maxCheckAble: number;
  height: string = '';
  isVerticalDisplay = false; 
  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    this.form.controls[this.fields.key].setValue([{'id': 0, 'name': 'All'}]);
    if(this.fields?.options) {
      this.firstOption = this.fields.options;
    }
    if((this.fields?.options?.length === 0 || !this.fields.options) && this.fields?.['metaData']?.['showAll']) {
        this.firstOption = { id: 0, name: 'All' };
    }
    if(this.fields?.['metaData']?.['isVerticalDisplay']) {
      this.isVerticalDisplay = true;
    }
    this.maxCheckAble = this.fields.maxCheckable;
    this.getHeight();
    this.getData();
  }

  getHeight() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("fieldHeight")) {
      this.height = this.fields.metaData['fieldHeight'];
      this.cdr.detectChanges();
    }
  }

  getData(params = {}) {
    params['limit'] = 20;
    this.service.getTypeHeadSearch(this.fields.url.concat(this.service.toQueryParams(params))).subscribe((result) => {
      this.options = result.results;
      if (this.firstOption) {
        this.options.splice(0, 0, this.firstOption);
      }
      this.cdr.detectChanges();
    });
  }

  search(text) {
    this.getData({'search': text});
  }

  isChecked(id) {
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      const data = this.form.controls[this.fields.key].value;
      if(data.findIndex(x => x.id === id) !== -1) {
        return true;
      }
    }
    return false;
  }

  removeFirstData(data) {
    let index = data.findIndex(x => x.id === this.firstOption.id);
    if(index !== -1) {
      data.splice(index, 1);
    }
    return data;
  }

  setValue(opt: Options) {
    let data: Options[] = [];
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      data = this.form.controls[this.fields.key].value;
    }
    if (this.fields?.['metaData']?.['isSingleSelect']) {
      data = [];
      data.push(opt);
      this.form.controls[this.fields.key].setValue(data);
      return;
    }
    if (opt.id === this.firstOption['id']) {
      // check if value is checked or unchecked
      if (data?.[0]?.['id'] !== this.firstOption['id']) {
        data = [];
        data.push(opt);
      } else {
        data = [];
      }
    } else {
      data = this.removeFirstData(data);
      let index = data.findIndex(x => x.id === opt.id);
      if(index === -1) {
        data.push(opt);
      } else {
        data.splice(index, 1);
      }
    }
    this.form.controls[this.fields.key].setValue(data);
  }

}

export class Options {
  id: number;
  name: string;
}
