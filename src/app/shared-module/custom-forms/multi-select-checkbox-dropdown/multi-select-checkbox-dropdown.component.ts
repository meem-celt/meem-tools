import { Component, Input, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef, HostListener } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { FieldControlService } from '../_service/field-control.service';

@Component({
  selector: 'app-multi-select-checkbox-dropdown',
  templateUrl: './multi-select-checkbox-dropdown.component.html',
  styleUrls: ['./multi-select-checkbox-dropdown.component.scss']
})
export class MultiSelectCheckboxDropdownComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @ViewChild('dropDown') dropDown: ElementRef;

  private searchSubject: Subject<any> = new Subject();

  show = false;
  options: any = [];
  originalOptions: any = [];
  searchTerm: string = '';
  offset: number = 0;
  setHeight: string = 'h40';
  loading = false;
  singleCheckbox = false;
  pkKey = "id";

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef, private fieldCS: FieldControlService) { }

  ngAfterViewInit() {
    if (this.fields.metaData && this.fields.metaData['singleCheckbox']) {
      this.singleCheckbox = true;
    }
    if (this.fields.metaData?.customPrimaryKey) {
      this.pkKey = this.fields.metaData.customPrimaryKey;
    }
    this.getHeight();
    this.setDefaultOption();
    this.getData();
    this.fields["queryOperator"] = this.fields["metaData"] && this.fields["metaData"]["useCustomQueryOperator"] ? this.fields["metaData"]["useCustomQueryOperator"] : "__in";
    this.searchSubject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchTerm = searchTextValue;
      this.offset = 0;
      this.options = [];
      this.getData();
    });
  }

  getHeight() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("fieldHeight")) {
      this.setHeight = this.fields.metaData['fieldHeight'];
      this.cdr.detectChanges();
    }
  }

  addExtraOptions() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("extraOptions")) {
      this.options.push.apply(this.options, this.fields.metaData['extraOptions']);
      this.cdr.detectChanges();
    }
  }

  addConstantOptions() {
    this.originalOptions = [];
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("options")) {
      this.originalOptions.push.apply(this.originalOptions, this.fields.metaData['options']);
      if(this.searchTerm){  
        this.originalOptions = this.originalOptions.filter(ele => ele.name.toUpperCase().includes(this.searchTerm.toUpperCase()));
      }
      this.options = this.originalOptions;
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  setDefaultOption() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("defaultOption")) {
      this.form.controls[this.fields.key].setValue(this.fields.metaData['defaultOption']);
      this.cdr.detectChanges();
    }
  }

  singleCheckboxDefault() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("singleCheckboxDefault")) {
      this.form.controls[this.fields.key].setValue([this.options[0]]);
      this.cdr.detectChanges();
    }
  }

  search(e) {
    this.searchSubject.next(e);
  }

  getData() {
    this.loading = true;
    let params = {
      'limit': 10,
      'start': this.offset
    };
    if(this.fields.metaData['customKeySearch']){
      let customKey = this.fields.metaData['customKeySearch'];
      params[customKey]= this.searchTerm;
    } else if (this.searchTerm && this.searchTerm.length > 0) {
      params['search'] = this.searchTerm;
    }
    if (this.fields.url) {
      this.service.getTypeHeadSearch(this.fields.url + '&' + this.service.toQueryParams(params)).subscribe((result) => {
        if (this.offset === 0) {
          this.addExtraOptions();
        }
        this.loading = false;
        this.options.push.apply(this.options, [...result.results]);
        if (this.offset === 0) {
          this.singleCheckboxDefault();
        }
        this.cdr.detectChanges();
      });
    } else if(this.fields.metaData) {
      this.addConstantOptions();
    }
  }

  checkIfAlreadySelected(object_id) {
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      const selectedItems = this.form.controls[this.fields.key].value;
      if (selectedItems && selectedItems.length > 0 && selectedItems.findIndex(el => el[this.pkKey] == object_id) !== -1) {
        return true;
      }
      return false;
    }
  };

  updateSelection(event, object_id) {
    let values = [];
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      values = this.form.controls[this.fields.key].value;
      if (values.length > 0) {
        const isAll = this.fields.metaData?.extraOptions ? this.options.filter(el => el["name"]?.toLowerCase() == 'all') : [];
        if (isAll.length > 0 && object_id == isAll[0][this.pkKey] && event.target.checked) {
          values = isAll;
        } else {
          if (isAll.length > 0 && object_id != isAll[0][this.pkKey]) {
            const index = values.findIndex(el => el[this.pkKey] == isAll[0][this.pkKey]);
            if (index > -1) {
              values.splice(index, 1);
            }
          }
          if (event.target.checked) {
            const index = this.options.findIndex(el => el[this.pkKey] == object_id);
            if (index > -1) {
              values.push(this.options[index]);
            }
          } else {
            const index = values.findIndex(el => el[this.pkKey] == object_id);
            if (index > -1) {
              values.splice(index, 1);
            }
          }
        }
      } else {
        const index = this.options.findIndex(el => el[this.pkKey] == object_id);
        if (index > -1) {
          values = [this.options[index]];
        }
      }
    } else {
      const index = this.options.findIndex(el => el[this.pkKey] == object_id);
      if (index > -1) {
        values.push(this.options[index]);
      }
    }
    this.form.controls[this.fields.key].setValue(values);
    if (Array.isArray(values) && values.length === 0) {
      this.form.controls[this.fields.key].reset();
    }
  }

  // Lazyload Callback
  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('horizontal-scroll');
    if (Math.round(obj.scrollTop) === (obj.scrollHeight - obj.offsetHeight)) {
      this.offset += 10;
      this.getData();
    }
  }
}