import { Component, Input, AfterViewInit, ChangeDetectorRef, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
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
  searchText: string = '';

  constructor(private service: ApiService, private cdr: ChangeDetectorRef) { }

  // ngOnChanges(changes: SimpleChanges) {
  //   this.firstOption = changes.fields.currentValue.options;
  //   this.maxCheckAble = changes.fields.currentValue.maxCheckAble;
  //   this.getData();
  // }

  ngAfterViewInit() {
    // this.form.controls[this.fields.key].setValue([{'id': 0, 'name': 'All'}]);
    this.firstOption = this.fields.options;
    this.firstOption.disabled = false;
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
    } else if (this.fields.key.includes('year')) {
      let currentYear = new Date().getFullYear();
      this.options = [];
      for (let i = 1; i <= 5; i++) {
        this.options.push({ 'id': i, 'name': String(currentYear - i+1), 'value': currentYear - i+1, 'disabled': false });
      }
      this.options.splice(0, 0, this.firstOption);
    } else if (this.fields.key.includes('dimension')) {
      /* Dimension Filter Options */
      let dimensionFilterOptions = [
        { 'id': 1, 'name': 'Advertiser', 'value': 'advertiser', 'filterValue': 'advertiser__name' },
        { 'id': 2, 'name': 'Brand', 'value': 'brand', 'filterValue': 'brand' },
        { 'id': 3, 'name': 'Agency', 'value': 'agency', 'filterValue': 'agency__name' },
        { 'id': 4, 'name': 'Sales Person', 'value': 'salesPerson', 'filterValue': 'salesPerson__user__username' }
      ];
      this.options = dimensionFilterOptions;
      if (this.firstOption) {
        this.options.splice(0, 0, this.firstOption);
      }
    }
    this.cdr.detectChanges();
  }

  search(text) {
    this.searchText = text;
  }

  isChecked(id) {
    let output = false;
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      const data = this.form.controls[this.fields.key].value;
      if (data.findIndex(x => x.id === id) !== -1) {
        output = true;
      }
      if(data.findIndex(x => x.name==="Last 1 Year") == -1 && data.length>0) {
        this.options[0].disabled = true;
      }
    }
    return output;
  }

  setValue(opt: Options, event) {
    let data: Options[] = [];
    if (event.target.checked) {
      if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
        data = this.form.controls[this.fields.key].value;
      }
      if (data.length < this.maxCheckAble) {
        data.push(opt);
        if(data.length>0){
          let ind = data.findIndex(x => x.name === "Last 1 Year");
          if(opt.id!==0){
            this.options[0].disabled= true;
            if (ind > -1) {
              data.splice(ind, 1);
            }
          }
        }
        this.form.controls[this.fields.key].setValue(data);
      } else {
        data.splice(0, 1);
        data.push(opt);
        this.form.controls[this.fields.key].setValue(data);
      }
    } else {
      if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
        data = this.form.controls[this.fields.key].value;
        let index = data.findIndex(x => x.id === opt.id);
        if (index > -1) {
          data.splice(index, 1);
        }
        if(data.length===0){
          this.options[0].disabled= false;
        }
        this.form.controls[this.fields.key].setValue(data);
      }
    }
  }
}

export class Options {
  id: number;
  name: string;
  disabled: boolean;
}