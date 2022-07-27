import { Component, Input, AfterViewInit, ChangeDetectorRef, SimpleChanges } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-multi-select-checkbox-dropdown-small-db',
  templateUrl: './multi-select-checkbox-dropdown-small.component.html',
  styleUrls: ['./multi-select-checkbox-dropdown-small.component.scss']
})
export class MultiSelectCheckboxDropdownSmallComponent implements AfterViewInit {

  @Input() fields: any;
  @Input() form: UntypedFormGroup;

  data: any;
  options: any[];
  firstOption: Options;
  maxCheckAble: number;
  searchText: string = '';
  monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

  constructor(private service: ApiService, private cdr: ChangeDetectorRef) { }

  ngOnChanges(changes: SimpleChanges) {
    this.firstOption = changes?.fields?.currentValue?.options;
    this.maxCheckAble = changes?.fields?.currentValue?.maxCheckAble;
    if(changes.fields?.currentValue && !changes.fields?.firstChange) {
      this.getData();
    }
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
        this.cdr.detectChanges();
      });
    } else if (this.fields.key.includes('year')) {
      let currentYear = new Date().getFullYear();
      this.options = [];
      if (this.fields && this.fields.metaData && !this.fields.metaData.isProgrammatic) {
        for (let i = 0; i <= 5; i++) {
          if (currentYear - i + 1 === currentYear) {
            let current_year = String(new Date().getFullYear()).concat(' (This year)');
            this.options.push({ 'id': i + 1, 'name': current_year, 'value': currentYear - i + 1 });
          } else {
            this.options.push({ 'id': i + 1, 'name': String(currentYear - i + 1), 'value': currentYear - i + 1 });
          }
        }
        this.options.splice(0, 0, this.firstOption);
      } else {
          for (let i = 1; i <= 5; i++) {
            this.options.push({ 'id': i, 'name': String(currentYear - i + 1), 'value': currentYear - i + 1 });
          }
          this.options.splice(0, 0, this.firstOption);
        }
      } else if (this.fields.key.includes('month')) {
        let currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth()
        this.options = [];
        let j=1;
        
        for (let i = currentMonth; i >= 0; i--) {
          this.options.push({ 'id': j++, 'name': this.monthNames[i] + ' ' + currentYear, 'value': {month: (i+1).toString(), year: currentYear.toString()} });
          
          //Logic to push previous year months also to the dropdown
          if(i === 0 && currentYear == new Date().getFullYear()) {
            currentYear -= 1;
            i = 12;
          }
        }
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
      this.cdr.detectChanges();
    }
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
            if (ind > -1) {
              data.splice(ind, 1);
            }
          }else if(opt.id===0){
            data = [];
            data.push(opt);
          }
        }
        this.form.controls[this.fields.key].setValue(data);
      } else {
        if(opt.id===0){
          data = [];
        }else{
          data.splice(0, 1);
        }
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
        this.form.controls[this.fields.key].setValue(data);
      }
    }
  }
}

export class Options {
  id: number;
  name: string;
}