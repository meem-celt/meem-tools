import { Component, Input, HostListener, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { HttpErrorResponse } from '@angular/common/http';
import { FieldControlService } from '../_service/field-control.service';

@Component({
  selector: 'app-multi-select-checkbox-dropdown-togglable',
  templateUrl: './multi-select-checkbox-dropdown-togglable.component.html',
  styleUrls: ['./multi-select-checkbox-dropdown-togglable.component.scss']
})
export class MultiSelectCheckboxDropdownTogglableComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @ViewChild('dropDown') dropDown: ElementRef;
  show = false;
  options: any = [];
  valueDropDown: any = [];
  searchText: string = '';
  next = 0;
  initial_state = true;
  fetchDropdOwnData = false;
  valid = true;
  disableSearch = false;
  disable = false;

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef, private fieldCS: FieldControlService) {
  }

  ngAfterViewInit() {
    this.getData();
    this.search('');
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value
      && this.form.controls[this.fields.key].value[0].hasOwnProperty("id")
      && this.form.controls[this.fields.key].value[0].hasOwnProperty("name")) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
      this.initial_state = false;
    } else {
      if (this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value.hasOwnProperty("id")
        && !this.form.controls[this.fields.key].value.hasOwnProperty("name")) {
        this.setIDName({ "id": this.form.controls[this.fields.key].value["id"] });
      }
      if (this.form.controls[this.fields.key].value && Number.isInteger(this.form.controls[this.fields.key].value)) {
        this.setIDName({ "id": this.form.controls[this.fields.key].value });
      }
      if (!this.dropDown) {
        this.valueDropDown.push({ 'name': this.form.controls[this.fields.key].value });
        this.initial_state = false;
      }
    }
    if (!this.fields.url && this.fields.options) {
      this.options = this.fields.options;
    }

    // Add the All option if selected in metadata
    if (this.fields['metaData']['showAll']) {
      this.options.push({ id: 0, name: 'All' });
    }

    this.setDefaultValue();
    this.setDefaultValueSelf();
    this.setSearchFilterByKey();
    this.setSearchFilterByLocalStorageKey();
    this.setDisableSearch();
    this.checkIfSelectAll();
    this.setDisable();

    this.form.controls[this.fields.key].valueChanges.subscribe((result) => {
      this.valueDropDown = result ? result : [];
    });

    this.cdr.detectChanges();
  }

  setDefaultValue() {
    if (this.fields.metaData && this.fields.metaData['initialDefaultValue']
      && (this.form.controls[this.fields.key].value === undefined || this.form.controls[this.fields.key].value === null ||
        this.form.controls[this.fields.key].value === "")) {
      this.valueDropDown = [this.fields.metaData['initialDefaultValue']];
      this.form.controls[this.fields.key].setValue([this.fields.metaData['initialDefaultValue']]);
    }
  }

  setDefaultValueSelf() {
    if (this.fields.metaData && this.fields.metaData['initialDefaultValueSelf'] && this.fields.metaData['initialDefaultValueSelfURL']
      && (this.form.controls[this.fields.key].value === undefined || this.form.controls[this.fields.key].value === null ||
        this.form.controls[this.fields.key].value === "")) {
      this.service.getBaseURL("core/users/me/?fields=id,name").subscribe(result => {
        if (result && result.hasOwnProperty('id') && result.hasOwnProperty('name')) {
          const url = this.fields.metaData['initialDefaultValueSelfURL'];
          this.service.getBaseURL(url + result['id']).subscribe(data => {
            if (data && data.results.length > 0 && data.results[0]) {
              this.form.controls[this.fields.key].setValue([data.results[0]]);
            }
          });
        }
      })
    }
  }

  setIDName(params) {
    this.service.getBaseURL(this.fields.url + this.service.toQueryParams(params)).subscribe(result => {
      if (result.results && result.results.length > 0) {
        this.valueDropDown = [result.results[0]];
      }
    });
  }

  setSearchFilterByLocalStorageKey() {
    if (this.fields.metaData && this.fields.metaData['localStorageKey'] && this.fields.metaData['localStorageKeyField']) {
      this.next = 0;
      let param = {};
      param[this.fields.metaData['localStorageKeyField']] = localStorage.getItem(this.fields.metaData['localStorageKey']);
      this.getData(param);
    }

    this.form.controls[this.fields.key].valueChanges.subscribe((result) => {
      this.valueDropDown = result ? result : [];
    });
    this.cdr.detectChanges();
  }


  setSearchFilterByKey() {
    if (this.fields.metaData && this.fields.metaData['filterByKey'] && this.fields.metaData['filterField']) {
      this.form.controls[this.fields.metaData['filterByKey']].valueChanges.subscribe((value) => {
        this.next = 0;
        let param = {};
        param[this.fields.metaData['filterField']] = value.id;
        this.getData(param);
      });
    }

    this.form.controls[this.fields.key].valueChanges.subscribe((result) => {
      this.valueDropDown = result ? result : [];
    });
  }

  @HostListener('document:mousedown', ['$event'])
  onGlobalClick(event): void {
    if (this.dropDown && !this.dropDown.nativeElement.contains(event.target)) {
      this.show = false;
    } else {
      if (!this.show) {
        this.fetchDropdOwnData = false;
      }
    }

  }

  getValue() {
    if (this.valueDropDown && this.valueDropDown.length === 1) {
      return this.valueDropDown[0]['name'];
    } else if (this.valueDropDown && this.valueDropDown.length > 1) {
      return `${this.valueDropDown.length} options selected`;
    } else {
      return null;
    }
  }

  get activeId() {
    return this.valueDropDown ? this.valueDropDown['id'] : null;
  }

  getData(params = {}) {
    if (this.next == null) {
      return;
    }
    params['start'] = this.next;
    if (this.searchText) {
      params['search'] = this.searchText;
    }

    if (this.fields.metaData && this.fields.metaData['localStorageKey'] && this.fields.metaData['localStorageKeyField']) {
      params[this.fields.metaData['localStorageKeyField']] = localStorage.getItem(this.fields.metaData['localStorageKey']);
    }

    this.service.getBaseURL(this.fields.url + this.service.toQueryParams(params)).subscribe(result => {
      this.fetchDropdOwnData = true;
      if (result['previous'] == null) {
        this.options = [];
        this.options = this.options.concat(result['results']);
      } else {
        this.options = this.options.concat(result['results']);
      }
      if (this.fields['metaData']['showAll']) {
        let firstOption = { id: 0, name: 'All' };
        this.options.splice(0, 0, firstOption);
      }
      this.options.filter(el => {
        if (this.valueDropDown && el.id === this.valueDropDown['id']) {
          this.valueDropDown = el;
        }
      });
      if (result['next'] !== null) {
        this.next += 10;
      } else {
        this.next = null;
      }
    }, (error: HttpErrorResponse) => {
      this.options = [];
      this.next = null;
      this.fetchDropdOwnData = true;
    });
  }

  search(search) {
    this.searchText = search;
    if (this.fields.url) {
      this.next = 0;
      if (this.fields.metaData && this.fields.metaData['filterByKey'] && this.fields.metaData['filterField']) {
        this.setSearchFilterByLocalStorageKey();
      } else {
        this.getData();
      }
    }
  }

  setValue(value) {
    this.initial_state = false;
    if (JSON.stringify(value) !== JSON.stringify(this.valueDropDown)) {
      this.valueDropDown = [value];
      this.form.controls[this.fields.key].setValue([value]);
      this.show = !this.show;
    } else {
      this.valueDropDown = '';
      this.form.controls[this.fields.key].setValue('');
      this.show = !this.show;
    }
  }

  checkIfAlreadySelected(object_id) {
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      const selectedItems = this.form.controls[this.fields.key].value;
      if (selectedItems && selectedItems.length > 0 && selectedItems.findIndex(el => el["id"] == object_id) !== -1) {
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
        const isAll = this.options.filter(el => el["name"].toLowerCase() == 'all');
        if (isAll.length > 0 && object_id == isAll[0]["id"] && event.target.checked) {
          values = isAll;
        } else {
          if (isAll.length > 0 && object_id != isAll[0]["id"]) {
            const index = values.findIndex(el => el["id"] == isAll[0]["id"]);
            if (index > -1) {
              values.splice(index, 1);
            }
          }
          if (event.target.checked) {
            const index = this.options.findIndex(el => el["id"] == object_id);
            if (index > -1) {
              values.push(this.options[index]);
            }
          } else {
            const index = values.findIndex(el => el["id"] == object_id);
            if (index > -1) {
              values.splice(index, 1);
            }
          }
        }
      } else {
        const index = this.options.findIndex(el => el["id"] == object_id);
        if (index > -1) {
          values = [this.options[index]];
        }
      }
    } else {
      const index = this.options.findIndex(el => el["id"] == object_id);
      if (index > -1) {
        values.push(this.options[index]);
      }
    }
    this.form.controls[this.fields.key].setValue(values);
  };

  setDisableSearch() {
    if (this.fields.metaData && this.fields.metaData['disableSearch']) {
      this.disableSearch = true;
    }
  }

  checkIfSelectAll() {
    if (this.fields.metaData && this.fields.metaData['selectAll']) {
      if (this.options.length == 0) {
        setTimeout(() => {
          this.checkIfSelectAll();
        }, 250);
      } else {
        this.form.controls[this.fields.key].setValue(this.options);
        this.valueDropDown = [...this.options];
      }
    }
  }

  setDisable() {
    if (this.fields.metaData && this.fields.metaData['disableByDefault']) {
      this.disable = true;
    }
  }

  @HostListener('scroll') scroll() {
    let obj = document.getElementById('typehead-dropdown-scroller');
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight) === (obj.scrollHeight - obj.offsetHeight)) {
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
