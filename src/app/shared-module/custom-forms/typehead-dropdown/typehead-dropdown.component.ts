import { Component, Input, HostListener, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-typehead-dropdown',
  templateUrl: './typehead-dropdown.component.html',
  styleUrls: ['./typehead-dropdown.component.scss']
})
export class TypeheadDropdownComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @ViewChild('dropDown') dropDown: ElementRef;
  show = false;
  options: any = [];
  valueDropDown: {};
  searchText: string = '';
  next = 0;
  initial_state = true;
  fetchDropdOwnData = false;

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    this.getData();
    this.search('');
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value
      && this.form.controls[this.fields.key].value.hasOwnProperty("id")
      && this.form.controls[this.fields.key].value.hasOwnProperty("name")) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
      this.initial_state = false;
    } else {
      if (this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value !== undefined 
          && this.form.controls[this.fields.key].value.hasOwnProperty("id")
          && !this.form.controls[this.fields.key].value.hasOwnProperty("name")) {
        this.setIDName({ "id": this.form.controls[this.fields.key].value["id"] });
      }
      if (this.form.controls[this.fields.key].value && Number.isInteger(this.form.controls[this.fields.key].value)) {
        this.setIDName({ "id": this.form.controls[this.fields.key].value });
      }
      if (!this.dropDown) {
        this.valueDropDown = { 'name': this.form.controls[this.fields.key].value };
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
    this.setValueByKey();
    this.valueUpdateOnID();
    this.setValueUponOtherFields();
    this.setUrlUponOtherFields();
    this.checkIfDisabled();
    this.checkIfUrlChangedByOtherFields();

    this.form.controls[this.fields.key].valueChanges.subscribe((result) => {
      this.valueDropDown = result ? result : [];
    });

    this.cdr.detectChanges();
  }

  // Update the value using listener when controler is updated with ID
  valueUpdateOnID() {
    this.form.controls[this.fields.key].valueChanges.subscribe(value => {
      if (Number.isInteger(value)) {
        this.setIDName({ "id": value });
      }
    })
  }
  
  checkIfDisabled() {
    this.form.controls[this.fields.key].statusChanges.subscribe(res => {
       if(res === 'DISABLED') {
        this.fields.disabled = true;
       }
    });
  }

  setValueUponOtherFields() {
    if (this.fields.metaData && this.fields.metaData['lookUp']) {
      const lookUp = this.fields.metaData['lookUp'];
      if (lookUp['field'] && lookUp['URL'] && lookUp['key']) {
        this.form.controls[lookUp['key']].valueChanges.subscribe((value) => {
          if (value) {
            let param = {};
            param[lookUp['field']] = value.id;
            this.service.getBaseURL(lookUp['URL'].toString().concat(this.service.toQueryParams(param))).subscribe(data => {
              if (data && data.results.length > 0) {
                if(this.fields.metaData && this.fields.metaData['lookUp']['formArr']) {
                  this.fields.metaData['lookUp']['formArr'].forEach(element => {
                    if(data.results[0][element.key]) {
                       const value = data.results[0][element.key];
                       this.form.controls[element.formKey].setValue(value);
                       if(element['disabled']) {
                        this.form.controls[element.formKey].disable();          
                       }
                    } else {
                      if(element['disabled']) {
                        this.form.controls[element.formKey].disable();
                       }
                       if(element['setValueByDefault'] && this.form.controls[this.fields.key].touched) {
                         if(element['setValueByDefault']['setDefault']) {
                          this.form.controls[element.formKey].setValue(element['setValueByDefault']['value']);
                         }
                         if(element['setValueByDefault']['url'] && element['setValueByDefault']['id']) {
                            let url = element['setValueByDefault']['url'] + element['setValueByDefault']['id'];
                            this.service.getBaseURL(url).subscribe(data => {
                              if(data && data.results && JSON.stringify(data.results[0]) !== JSON.stringify(this.form.controls[element.formKey].value)) {
                                this.form.controls[element.formKey].setValue(data.results[0]);
                              }
                            });
                         }
                      }
                    }
                  });
                }
              }
            });
          } else {
            this.form.controls[this.fields.key].enable();
            this.fields.disabled = false;
          }
        });
      }
    }
  }

  setUrlUponOtherFields() {
    if (this.fields.metaData['changeUrlOfOtherFeilds']) {
      this.form.controls[this.fields.key].valueChanges.subscribe((value) => {
        if (value && value.name) {
          this.form.controls[this.fields.metaData['fieldKey']].setValue('');
          let url = this.fields.metaData['fieldUrl'];
          if (this.fields.metaData['includeValueFromOtherField']) {
            // for particular selected meeting type, take value of the type and pass it to url
            if(this.form.controls[value.name] && this.form.controls[value.name].value) {
              let values = this.form.controls[value.name].value
              url = url + value.name + '=' + values.id + '&';
            }
          } else {
            url = url + this.fields.metaData['key'] + '=' + value.id + '&';
          }
          this.form.controls[this.fields.metaData['fieldKey']]['urlSetByOtherField'] = url;
        } else {
          this.form.controls[this.fields.metaData['fieldKey']].setValue('');
          if (this.form.controls[this.fields.metaData['fieldKey']]['urlSetByOtherField']) {
            this.form.controls[this.fields.metaData['fieldKey']]['urlSetByOtherField'] = this.fields.metaData['fieldUrl'];
          }
        }
      });
    }
  }

  checkIfUrlChangedByOtherFields() {
    if (this.fields.metaData && this.fields.metaData['UrlChangedByOtherFeilds']) {
      if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key]['urlSetByOtherField']) {
        this.fields.url = this.form.controls[this.fields.key]['urlSetByOtherField'];
      }
    } 
  }

  setDefaultValue() {
    if (this.fields.metaData && this.fields.metaData['initialDefaultValue']
      && (this.form.controls[this.fields.key].value === undefined || this.form.controls[this.fields.key].value === null ||
        this.form.controls[this.fields.key].value === "")) {
      this.valueDropDown = this.fields.metaData['initialDefaultValue'];
      this.form.controls[this.fields.key].setValue(this.fields.metaData['initialDefaultValue']);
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
              this.form.controls[this.fields.key].setValue(data.results[0]);
              if(this.fields.metaData['disable']) {
                this.form.controls[this.fields.key].disable();
              }
            }
          });
        }
      })
    }
  }

  setIDName(params) {
    this.service.getBaseURL(this.fields.url + this.service.toQueryParams(params)).subscribe(result => {
      if (result.results && result.results.length > 0) {
        this.setValue(result.results[0], true);
      }
    });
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
    this.cdr.detectChanges();
  }

  setValueByKey() {
    if (this.fields.metaData && this.fields.metaData['valueByKey'] && this.fields.metaData['valueFieldURL']) {
      this.form.controls[this.fields.metaData['valueByKey']].valueChanges.subscribe((value) => {
        if (value && value.hasOwnProperty("id") 
          && (this.form.controls[this.fields.key].value === null || this.form.controls[this.fields.key].value === undefined)) {
          this.service.getBaseURL(this.fields.metaData['valueFieldURL'].toString().concat(value.id)).subscribe(result => {
            if (result && result.results.length > 0) {
              const field = result.results[0][this.fields.key];
              this.setValue(field, true);
            }
          });
        }
      });
    }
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
    }

  }

  getValue() {
    if (this.valueDropDown && this.valueDropDown['name']) {
      return this.valueDropDown['name'];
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
    this.checkIfUrlChangedByOtherFields();
    this.service.getBaseURL(this.fields.url + this.service.toQueryParams(params)).subscribe(result => {
      this.fetchDropdOwnData = true;
      if (result['previous'] == null) {
        this.options = [];
        this.options = this.options.concat(result['results']);
      } else {
        this.options = this.options.concat(result['results']);
      }
      if (this.fields['metaData']['showAll']) {
        let firstOption = {id: 0, name: 'All'};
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
      this.getData();
    }
  }

  setValue(value, dynamic = false) {
    this.initial_state = false;
    if (JSON.stringify(value) !== JSON.stringify(this.valueDropDown)) {
      this.valueDropDown = value;
      this.form.controls[this.fields.key].setValue(value);
    } else if (!dynamic && JSON.stringify(value) === JSON.stringify(this.valueDropDown)) {
      this.valueDropDown = '';
      this.form.controls[this.fields.key].setValue('');
    }
    if (!dynamic) {
      this.show = !this.show;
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