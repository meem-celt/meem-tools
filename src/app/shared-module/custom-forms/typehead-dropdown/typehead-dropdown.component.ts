import { Component, Input, HostListener, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';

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
  params = {};

  constructor(private service: ApiService,
    private route: Router,
    private cdr: ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    this.getData();
    this.search('');
    if (!this.fields.url && this.fields.options) {
      this.options = this.fields.options;
    }

    // Add the All option if selected in metadata
    if (this.fields['metaData']['showAll']) {
      this.options.push({ id: 0, name: 'All' });
    }
    if (this.form.controls[this.fields.key].value) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
      this.setValueOnChange();
    }

    this.setInitialValueDynamically();
    this.setDefaultValue();
    this.setDefaultValueSelf();
    this.setSearchFilterByKey();
    this.setValueByKey();
    this.valueUpdateOnID();
    this.checkIfDisabled();
    this.setValueOrUrlByOtherFields();
    this.setValueByUrlParams();
    this.form.controls[this.fields.key].valueChanges.subscribe((result) => {
      this.valueDropDown = result ? result : [];
      this.setValueOnChange();
    });

    if (this.fields.metaData && this.fields.metaData.disableByDefault) {
      this.fields.disabled = true;
    }

    this.cdr.detectChanges();
  }

  // Update the value using listener when controler is updated with ID
  valueUpdateOnID() {
    this.form.controls[this.fields.key].valueChanges.subscribe(value => {
      if (Number.isInteger(value)) {
        this.setIDName({ "id": value });
      }
      if (value && value.hasOwnProperty('id') && value.hasOwnProperty('name')
          && this.fields.isDisabledOnUpdate) {
            if (!this.form.controls[this.fields.key].disabled) {
              this.form.controls[this.fields.key].disable();
            }
      } else {
        if (!this.form.controls[this.fields.key].enabled) {
          this.form.controls[this.fields.key].enable();
        }
      }
    })
  }
  
  setValueOnChange() {
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value
      && this.form.controls[this.fields.key].value.hasOwnProperty("id")
      && this.form.controls[this.fields.key].value.hasOwnProperty("name")) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
      this.initial_state = false;
    } else {
      if (this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value.hasOwnProperty("id")
        && !this.form.controls[this.fields.key].value.hasOwnProperty("name")) {
        this.setIDName({ "id": this.form.controls[this.fields.key].value["id"] });
      }
      if (this.form.controls[this.fields.key].value && Number.isInteger(Number(this.form.controls[this.fields.key].value))) {
        this.setIDName({ "id": this.form.controls[this.fields.key].value });
      }
      if (this.form.controls[this.fields.key].value && typeof this.form.controls[this.fields.key].value === "string") {
        this.setIDName({ 'name': this.form.controls[this.fields.key].value });
      }
      if (!this.dropDown) {
        this.valueDropDown = { 'name': this.form.controls[this.fields.key].value };
        this.initial_state = false;
      }
    }
  }

  checkIfDisabled() {
    this.form.controls[this.fields.key].statusChanges.subscribe(res => {
       if(res === 'DISABLED') {
        this.fields.disabled = true;
       }
    });
  }

  setValueOrUrlByOtherFields() {
    if (this.fields.metaData && this.fields.metaData['lookUp'] && this.fields.metaData['lookUp']['lookUpKey']) {
      const lookUp = this.fields.metaData['lookUp'];
      this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].valueChanges.subscribe(value => {
        if (value && value.hasOwnProperty('id') && value.id) {
          let param = {};
          if (lookUp['param']) {
            param[lookUp['param']] = value.id;
            this.service.getBaseURL(lookUp['url'].toString().concat(this.service.toQueryParams(param))).subscribe(data => {
              if (data && data.results && data.results[0] && data.results[0][this.fields.key]) {
                if (data.results[0][this.fields.key].hasOwnProperty('id'))
                  this.form.controls[this.fields.key].setValue(data.results[0][this.fields.key]);
              }
              if (lookUp['disabled']) {
                this.form.controls[this.fields.key].disable();
              }
            });
          } else {
            // set meeting type and customer type
            if(this.form.controls[this.fields.key].touched && this.form.controls[this.fields.key].dirty){
              this.form.controls[this.fields.key].setValue('');
            } else {
              this.form.controls[this.fields.key].markAsTouched();
            }
            if(lookUp['url']) {
              this.service.getBaseURL(lookUp['url']).subscribe(data => {
                if (data && data.results && data.results[0] && JSON.stringify(data.results[0].id) !== JSON.stringify(this.form.controls[this.fields.key].value.id)) {
                  this.form.controls[this.fields.key].setValue(data.results[0]);
                }
              });
            }
            // set url for brand in lead create/edit
            this.setUrlByOtherField(lookUp, value.id);
          }
        } else {
          this.form.controls[this.fields.key].setValue('');
          this.form.controls[this.fields.key].enable();
          this.fields.disabled = false;
          this.setUrlByOtherField(lookUp, '');
        }
      });
    }
  }

  setUrlByOtherField(lookUp, id) {
    if (lookUp['setUrl']) {
      let url = this.fields.metaData['lookUp']['fieldUrl'];
      if (lookUp['setUrlByName']) {
        let name = this.form.controls[this.fields.metaData['lookUp']['lookUpKey']] && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value['name'];
        if (name) {
          this.fields.disabled = false;
          url = url + name + '/?fields=id,name&';
        }
        else {
          this.fields.disabled = true;
          return;
        }
      } else if (lookUp['customParamKey']) {
        if (Array.isArray(lookUp['customParamKey'])) {
          lookUp['customParamKey'].forEach(el => {
            let id = this.form.controls[el['key']].value ? this.form.controls[el['key']].value['id'] : undefined;
            if (id) {
              url = url + el['value'] + '=' + id + '&';
            }
          })
        } else {
          url = url + this.fields.metaData['lookUp']['customParamKey'] + '=' + id + '&';
        }
        if (lookUp['wizardLookUpKey']) {
          const sessionStorageKey = lookUp.hasOwnProperty('wizardLookSessionStorageKey') ? lookUp['wizardLookSessionStorageKey'] : 'wizardProcessed';
          let id = JSON.parse(sessionStorage.getItem(sessionStorageKey))[lookUp['wizardLookUpKey']];
          url = url + lookUp['wizardLookUpCustomParamKey'] + '=' + id + '&';
        }
      } else {
        url = url + this.fields.metaData['lookUp']['lookUpKey'] + '=' + id + '&';
      }
      if (lookUp['setUrlByField']) {
        url = this.fields.metaData['lookUp']['fieldUrl'];
        let field_url = this.form.controls[this.fields.metaData['lookUp']['lookUpKey']] && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].value[this.fields.metaData['lookUp']['setUrlByField']];
        if (field_url) {
          this.fields.disabled = false;
          url = url + field_url + '/?fields=id,name&';
        }
        else {
          this.fields.disabled = true;
          return;
        }
      }
      this.fields.url = url;
    }
    this.getData();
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
        if (value && value.hasOwnProperty('id')) {
          this.next = 0;
          this.params[this.fields.metaData['filterField']] = value.id;
          this.getData();
        }
      });
    }
    this.cdr.detectChanges();
  }

  setValueByKey() {
    if (this.fields.metaData && this.fields.metaData['valueByKey'] && this.fields.metaData['valueFieldURL']
          && this.form.controls.hasOwnProperty(this.fields.metaData['valueByKey'])) {
      this.form.controls[this.fields.metaData['valueByKey']].valueChanges.subscribe((value) => {
        if (value && value.hasOwnProperty("id")) {
          if ((this.fields.metaData.hasOwnProperty('allowValueChangeAfterValueSet') && this.fields.metaData['allowValueChangeAfterValueSet'])
            || (this.form.controls[this.fields.key].value === null || this.form.controls[this.fields.key].value === undefined)) {
            this.service.getBaseURL(this.fields.metaData['valueFieldURL'].toString().concat(value.id)).subscribe(result => {
              if (result && result.results.length > 0) {
                const field = result.results[0][this.fields.key];
                this.setValue(field, true);
                if ((this.fields.metaData.hasOwnProperty('disabledOnUpdate') && this.fields.metaData['disabledOnUpdate'])) {
                  if (!this.form.controls[this.fields.key].disabled) {
                    this.fields.disabled = true;
                    this.form.controls[this.fields.key].disable();
                  }
                }
              }
            });
          }
        } else {
          this.setValue(null, true);
        }
      });
    }
    this.cdr.detectChanges();
  }

  setInitialValueDynamically() {
    if (this.fields.metaData && this.fields.metaData['initialDynamicValue']) {
      const dynamicSetValueMeta = this.fields.metaData['initialDynamicValue'];
      let filters = {};
      dynamicSetValueMeta['lookUps'].forEach(pair => {
        const controller = this.form.controls[pair['key']].valueChanges.subscribe((value) => {
          if (value && value.hasOwnProperty("id")) {
            filters[pair['field']] = value.id;
          }
        });
        if (controller) {
          controller.unsubscribe();
        }
      });
      this.service.getBaseURL(dynamicSetValueMeta['url'].concat(this.service.toQueryParams(filters))).subscribe(result => {
        if (result && result.results && result.results[0]) {
          this.setValue(result.results[0]);
        }
      });
    }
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
    const queryParams = Object.assign({}, params, this.params);
    this.service.getBaseURL(this.fields.url + this.service.toQueryParams(queryParams)).subscribe(result => {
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
    this.params['search'] = search;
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
    this.form.controls[this.fields.key].markAsTouched();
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

  setValueByUrlParams() {
    if (this.fields.metaData['setValueByUrlParams']) {
      let routes = this.route.url.split('/');
      const pageId = routes[routes.length - 1];
      if (this.route.url.includes(this.fields.metaData['routeURL'])) {
        this.service.getBaseURL(this.fields.metaData['url'] + pageId + '/?field=id,name').subscribe(res => {
          if (res) {
            this.form.controls[this.fields.key].setValue(res);
          }
        });
      }
    }
  }
}