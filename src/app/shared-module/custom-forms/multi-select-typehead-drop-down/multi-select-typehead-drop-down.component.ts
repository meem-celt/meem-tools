import { Component, OnInit, AfterViewInit, ViewChild, ElementRef, HostListener, ChangeDetectorRef, Output, EventEmitter, OnDestroy, Injector } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { HttpErrorResponse } from '@angular/common/http';
import { startWith, pairwise, debounceTime } from 'rxjs/operators';
import { UtilsService } from 'src/app/_services/utils.service';
import { Router } from '@angular/router';
import { Subject, Subscription, lastValueFrom } from 'rxjs';
import { Utility } from 'src/app/_helper/utils';
import { ParentComponent } from '../../parent/parent.component';
import { UserService } from 'src/app/_services/user.service';

@Component({
  selector: 'app-multi-select-typehead-drop-down',
  templateUrl: './multi-select-typehead-drop-down.component.html',
  styleUrls: ['./multi-select-typehead-drop-down.component.scss']
})
export class MultiSelectTypeheadDropDownComponent extends ParentComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('dropDown') dropDown: ElementRef;
  @ViewChild('textArea') textArea: ElementRef;
  @ViewChild('scrollBottom') scrollBottom: ElementRef;
  @Output() valueChange = new EventEmitter();
  show = false;
  options = [];
  searchText = '';
  valueDropDown = [];
  textareaTags = [];
  data: any;
  params = {};
  isMetaDataId = false;
  metaData = [];
  next = 0;
  urlId: any;
  activeUrl: any;
  width: string;
  leftColWidth: string = '';
  subject: Subject<any> = new Subject();
  dropDownOpen = false;
  fetchDropdOwnData = false;
  fetchSearchData = false;
  selectAllOption: boolean;
  allOptions = [];
  searchParam = 'search';
  isDisabled = false;
  dataSubscription: Subscription;

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef,
    private route: Router,
    private utilsService: UtilsService,
    private injector: Injector,
    public userService: UserService) {
      super(injector);
  }

  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
      this.search(this.searchText);
    });
    if(this.fields && this.fields.metaData && this.fields.metaData['searchParam']) {
      this.searchParam = this.fields.metaData['searchParam'];
    }
    if(this.fields.disabled){
      this.isDisabled = this.fields.disabled;
    }
  }

  ngAfterViewInit() {
    [this.activeUrl, this.urlId] = Utility.getIdAndUrl(this.route.url.split("?")[0]);
    if (this.form.controls[this.fields.key].value) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
      this.appendFieldInDropdownData(this.valueDropDown);
      this.calculateTagsShowAble();
      this.updateControllerValueIfOnlyIDExists();
    }
    this.form.controls[this.fields.key].valueChanges.subscribe((result) => {
      this.textareaTags = [];
      this.valueDropDown = result ? result : [];
      this.updateControllerValueIfOnlyIDExists();
      this.calculateTagsShowAble();
      setTimeout(() => {
        this.calculateTagsShowAble();
      }, 1500);
    });

    this.form.controls[this.fields.key].statusChanges.subscribe((result) => {
      if (!this.fields.disabled) {
        this.isDisabled = result === 'DISABLED' ? true : false;
      }
    });

    this.getData();

    // Recall the tags
    setTimeout(() => {
      this.calculateTagsShowAble();
    }, 2500);
    
    //switch tab in side-pane
    setTimeout(() => {
      this.setDefaultValueSelf();
      this.setValueIfFieldHasLookUp();
    }, 500);

    this.overrideWidth();
    this.setValueFromUrl();
    this.overrideLeftColWidth();
    this.setSearchFilterByLocalStorageKey();
    this.setSearchFilterByKey();
    this.checkIfAppendId();
    this.toggleMandatoryBasedOnFieldData();
    this.setDefaultLoggedInUser();
    this.sharedValueByShareService();
    this.getValueByShareService();
    this.setDynamicFilters();
    this.processValueUsingValueListener();
    // remove multiple objects with same ids
    if (this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value.length > 0) {
      const filteredArr = this.form.controls[this.fields.key].value.reduce((acc, current) => {
        const x = acc.find(item => item.id === current.id);
        if (!x) {
          return acc.concat([current]);
        } else {
          return acc;
        }
      }, []);
      this.form.controls[this.fields.key].setValue(filteredArr);
      this.valueDropDown = filteredArr;
    }
    if (this.form && !this.form['isEditForm']) {
      setTimeout(res => {
        const value = async () => await this.utilsService.setInitialValueFromDropdown(this.fields, this.form);
        value().then(data => {
          if (data) {
            if (this.form && this.form.controls && this.form.controls[this.fields.key] && !this.form.controls[this.fields.key].value) {
              this.setValue(data); this.updateValue([data]);
            }
          }
        });
      }, 500);
    }
    this.setSelectAll();
    this.setDefaultValue();
    this.cdr.detectChanges();
  }

  setDefaultValue() {
    const meta = this.fields.metaData['defaultValue'];
    if (!this.form['isEditForm'] && meta) {
      const url = `${this.fields.url}&name__in=${meta}&`;
      lastValueFrom(this.service.getBaseURL(url)).then(result => {
        if (result?.results?.length) {
          result.results.forEach((opt: any) => {
            this.setValue(opt);
          });
        }
      });
    }
  }

  setValueFromUrl() {
    if (this.fields.metaData['setValueFromUrl']) {
      let url = this.fields.metaData['setValueFromUrl']['url'];
      let field = this.fields.metaData['setValueFromUrl']['field'];
      let id = this.route.url.split('/').pop();
      this.service.getBaseURL(url + id).subscribe(result => {
        if (result?.results?.[0]?.[field]) {
          this.updateValue(result.results[0][field]);
        }
      });
    }
  }

  setDefaultValueSelf() {
    if (this.fields.metaData && this.fields.metaData['initialDefaultValueSelf'] && this.fields.metaData['initialDefaultValueSelfURL']
      && !this.form['isEditForm'] && (this.form.controls[this.fields.key].value === undefined || this.form.controls[this.fields.key].value === null ||
        this.form.controls[this.fields.key].value === "")) {
      let fields = "id,name";
      fields = this.fields.metaData["extraParams"] ? fields + ',' + this.fields.metaData["extraParams"].join() : fields;
      this.service.getBaseURL("core/users/me/?fields=" + fields).subscribe(result => {
        if (this.fields.metaData['lookUpKey']) {
          if (result && (!result.hasOwnProperty(this.fields.metaData['lookUpKey']) || (result.hasOwnProperty(this.fields.metaData['lookUpKey']) && !result[this.fields.metaData['lookUpKey']]))) {
            return;
          }
        }
        if (result && result.hasOwnProperty('id') && result.hasOwnProperty('name')) {
          const url = this.fields.metaData['initialDefaultValueSelfURL'];
          this.service.getBaseURL(url + result['id']).subscribe(data => {
            let value = data?.results;
            if (value?.length) {
              if (this.fields.metaData['selfKey']) {
                value = value.map((el: any) => el[this.fields.metaData['selfKey']]);
              }
              this.valueDropDown = [];
              this.updateValue(value);
              if (this.fields.metaData['disable']) {
                this.form.controls[this.fields.key].disable();
              }
            }
          });
        }
      })
    }
  }

  setSelectAll() {
    if (this.fields && this.fields.metaData && this.fields.metaData['setSelectAll']) {
      let params = Object.assign({ noPagination: true }, this.params);
  
      this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(params)).subscribe((result) => {
        if (result.length > 0) {
          this.selectAllOption = true;
          this.allOptions = result;
          this.cdr.detectChanges();
        }
      });
    }
  }

  clearFilterFromParams() {
    this.params = Object.keys(this.params).filter(el => el === 'start' || el === this.searchParam).reduce((obj, key) => {
      obj[key] = this.params[key];
      return obj;
    }, {});
  }

  checkIfAppendId() {
    if (this.fields.metaData['appendId']) {
      this.fields.url += this.urlId + '&';
    }
  }

  updateControllerValueIfOnlyIDExists() {
    let params = {};

    if (this.valueDropDown && Array.isArray(this.valueDropDown) && !this.valueDropDown.some(isNaN)) {
      if (this.valueDropDown.length > 0) {
        params = { "id__in": this.valueDropDown.join(",") };
        params['length'] = this.valueDropDown.length;
      }
    } else if (this.valueDropDown && this.valueDropDown.length > 0 && !this.valueDropDown[0].hasOwnProperty('name')) {
      const ids = this.valueDropDown.map(el => el.id);
      if (ids.length > 0) {
        params = { "id__in": ids.join(",") };
        params['length'] = ids.length;
      }
    }
    if (Object.keys(params).length > 0) {
      this.service.getBaseURL(this.fields.url + this.service.toQueryParams(params)).subscribe(result => {
        if (result.results && result.results.length > 0) {
          this.form.controls[this.fields['key']].setValue(result.results);
          this.calculateTagsShowAble();
        }
      });
    }
  }

  checkIfUrlChangedByOtherFields() {
    if (this.fields.metaData && this.fields.metaData['lookUp'] && this.fields.metaData['lookUp']['lookUpKey']
      && this.form.controls[this.fields.metaData['lookUp']['lookUpKey']])
      this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].valueChanges.pipe(startWith(1), pairwise()).subscribe(([prevValue, value]) => {
        if (value && value.hasOwnProperty('id') && value.id) {
          if (prevValue != 1 && prevValue.id != value.id) {
            this.updateValue('');
          }
          this.clearFilterFromParams();
          if (this.fields.metaData['lookUp']['includeValueFromOtherField'] && value.name) {
            if (this.form.controls[(value.name).toLowerCase()] && this.form.controls[(value.name).toLowerCase()].value) {
              this.params[(value.name).toLowerCase()] = this.form.controls[(value.name).toLowerCase()].value.id;
            } else {
              this.params[(value.name).toLowerCase()] = '';
            }
          } else if (this.fields.metaData['lookUp']['excludeValueFromOtherField'] && value) {
            if (value && value[this.fields.metaData['lookUp']['param']]) {
              this.params[this.fields.metaData['lookUp']['param'].concat('!')] = value[this.fields.metaData['lookUp']['param']];
            } else {
              this.params[this.fields.metaData['lookUp']['param'].concat('!')] = '';
            }
          } else {
            this.params[this.fields.metaData['lookUp']['lookUpKey']] = value.id;
          }
        } else {
          this.updateValue('');
          this.clearFilterFromParams();
        }
        this.setSelectAll();
      });
  }

  overrideWidth() {
    if (this.fields?.metaData?.width && typeof this.fields.metaData.width == 'string') {
      this.width = this.fields.metaData['width'];
    }
  }

  overrideLeftColWidth() {
    if (this.fields && this.fields.metaData && this.fields.metaData['leftColWidth']) {
      this.leftColWidth = this.fields.metaData['leftColWidth'];
    }
  }

  calculateTagsShowAble() {
    if (Array.isArray(this.valueDropDown) && this.valueDropDown.length>0 && this.textArea.nativeElement) {
      const textareaWidth = (this.textArea.nativeElement.clientWidth - (8 * 10) - 10);
      this.valueDropDown.forEach(el => {
        let width = (this.textareaTags.length * 31) + (this.textareaTags.map(el => (el?.[this.fields?.['custome_display_key']] ? el[this.fields['custome_display_key']] : el.name)).join("").length * 6) + 54;
        const index = this.textareaTags.findIndex(v => v.id === el.id);
        if (index == -1) {
          let name = el?.[this.fields?.['custome_display_key']] ? el[this.fields['custome_display_key']] : el.name
          if (name) {
            const nameLength = (name.length * 4);
            width += nameLength;
            if (textareaWidth > width) {
              this.textareaTags.push(el);
            }
          }
        }
      });
    }
    this.cdr.detectChanges();
  }

  setValueByUrlParams() {
    if (this.fields.metaData['setValueByUrlParams']) {
      let routes = this.route.url.split('/');
      const pageId = routes[routes.length - 1];
      if (this.route.url.includes(this.fields.metaData['routeURL'])) {
        this.service.getBaseURL(this.fields['url'] + this.fields.metaData['url'] + pageId).subscribe(res => {
          if (res) {
            this.updateValue(res);
          }
        });
      }
    }
  }

  @HostListener('document:mousedown', ['$event'])
  onGlobalClick(event): void {
    if (this.dropDown && !this.dropDown.nativeElement.contains(event.target)) {
      this.show ? this.form.controls[this.fields.key].markAsTouched() : '';
      this.show = false;
    } else {
      if (!this.show) {
        this.fetchDropdOwnData = false;
      }
      if (this.fields && this.fields.metaData && this.fields.metaData.filterName && this.fields.metaData.param) {
        let excludeValues = [];
        if (this.fields.metaData.filterName === this.fields.key) {
          excludeValues = this.fields.metaData.excludeControlValues;
          if (this.fields.metaData.excludeControlValues.length >= 0 && typeof this.fields.metaData.excludeControlValues === "object") {
            let param = this.fields.metaData.param.concat('__in!');
            this.params[param] = this.fields.metaData.excludeControlValues.filter(el => (el)).join(',');
          }
        }
      }
    }
  }

  setValueIfFieldHasLookUp() {
    if (this.form.controls[this.fields.metaData['lookUp'] && this.fields.metaData['lookUp']['lookUpKey']]) {
      if (this.fields.metaData['lookUp'].hasOwnProperty('noLookUpOnEdit') && this.fields.metaData['lookUp']['noLookUpOnEdit'] && this.form['isEditForm']){
        return;
      }
      let firstChange = true;
      this.form.controls[this.fields.metaData['lookUp']['lookUpKey']].valueChanges.pipe(debounceTime(1000)).subscribe(value => {
        if (firstChange && this.form['isEditForm']) {
          firstChange = false;
          return;
        }
        if (value) {
          if (Array.isArray(value)) {
            this.setDefaultOptions(value);
          }
          this.setValuesForLookUp(value, this.fields.metaData['lookUp']);
        }
      });
    }
  }

  setDefaultOptions(value: any) {
    if (this.fields.metaData['lookUp']['appendID'] && this.fields.metaData['lookUp']['populateKey']) {
      const ids: string = value.map((el: any) => el.id).join(',');
      let url = this.fields.metaData['lookUp']['url'] + [this.fields.metaData['lookUp']['appendID']] + '=' + ids;
      if (ids) {
        this.apiService.getBaseURL(url).subscribe((result: any) => {
          if (result?.results) {
            result = result.results;
          }
          this.valueDropDown = [];
          result.forEach((val: any) => {
            if (val[this.fields.metaData['lookUp']['populateKey']]) {
              this.valueDropDown = this.valueDropDown.concat(val);
            }
          });
          this.updateValue(this.valueDropDown);
        });
      }
    };
  }

  setValuesForLookUp(value, lookUp) {
    if (value && value.hasOwnProperty('id') && value.id && lookUp['url']) {
      this.next = 0;
      let param = {};
      param[lookUp['param']] = value.id;
      this.service.getBaseURL(lookUp['url'].toString().concat(this.service.toQueryParams(param))).subscribe(result => {
        if (result && result.hasOwnProperty('results') && result['results'].length > 0) {
          let value: any;
          if (lookUp?.customName && lookUp?.customId) {
            value = [];
            result.results.map(ele => { 
              ele[lookUp.customName] && ele[lookUp.customId] ? value.push({ name: ele[lookUp.customName], id: ele[lookUp.customId] })  : true;
            })
          } else {
            const lookupKey = lookUp.hasOwnProperty('lookUpKeyValueField') ? lookUp['lookUpKeyValueField'] : this.fields.key;
            value = result['results'][0][lookupKey];
          }
          if (Array.isArray(value)) {
            this.updateValue(value);
          } else {
            this.updateValue([value]);
          }
          this.valueDropDown = this.form.controls[this.fields.key].value;
          this.textareaTags = [];
          this.calculateTagsShowAble();
        }
      });
    }
  }

  getValue() {
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      if (!this.valueDropDown) {
        this.valueDropDown = this.form.controls[this.fields.key].value;
      } else if (this.valueDropDown && this.fields.custome_display_key && this.valueDropDown.hasOwnProperty(this.fields.custome_display_key) && this.valueDropDown[this.fields.custome_display_key]) {
        return this.valueDropDown[this.fields.custome_display_key].charAt(0).toUpperCase() + this.valueDropDown[this.fields.custome_display_key].slice(1);
      } 
      return this.valueDropDown['name'];
    } else {
      return this.fields.placeHolder;
    }
  }

  setParamsForFilteringData() {
    if (this.fields && this.fields.metaData) {
      let values = [];
      if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
        if ((this.form.controls[this.fields.key].value instanceof Object)) {
          let newArr = this.options.filter(o => this.form.controls[this.fields.key].value.some(({ id, name }) => o.id === id && o.name === o.name));
          this.valueDropDown = this.form.controls[this.fields.key].value;
          newArr = [...new Map(newArr.map(item => [item.id, item])).values()];
          newArr.forEach(element => {
            if (this.fields && this.fields.metaData && this.fields.metaData.param) {
              if (element[this.fields.metaData.param]) {
                const id = !element[this.fields.metaData.param] ? element.id : element[this.fields.metaData.param];
                this.isMetaDataId = true;
                values.push(id);
              } else {
                const id = element.id;
                this.metaData.push(id);
                this.isMetaDataId = true;
              }
            }
          });
        }
      }
      if (this.fields && this.fields.metaData && this.fields.metaData.param) {
        if (this.fields.metaData.filterName === this.fields.key) {
          this.data = {
            'filterName': this.fields.key,
            'includeControlValues': values
          };
          this.valueChange.emit(this.data);
          const finalExculdedValues = this.fields.metaData.excludeControlValues;
          if (this.fields.metaData.param) {
            if (finalExculdedValues.length >= 0) {
              let param = this.fields.metaData.param.concat('__in!');
              this.params[param] = finalExculdedValues.filter(el => (el)).join(',');
            }
          }
        }
      }
    }
  }

  getData() {
    if (this.searchText) {
      this.params[this.searchParam] = this.searchText;
    }
    this.checkIfUrlChangedByOtherFields();
    if (this.next !== null) {
      this.params['start'] = this.next;
      this.fields.url = this.fields.url.includes('$urlId') ? this.fields.url.replace('$urlId', this.urlId) : this.fields.url;
      if (this.dataSubscription) {
        this.dataSubscription.unsubscribe();
      }
      this.dataSubscription = this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(this.params)).subscribe({ next: result => {
        if (result.results.length > 0) {
          this.appendFieldInDropdownData(result['results']);
          if (this.fields && this.fields.hasOwnProperty('metaData') && this.fields['metaData'].hasOwnProperty('customField')) {
            let obj = [];
             result['results'].map(x => { 
               let data = { id: x[this.fields['metaData']['customField']].id, name: x[this.fields['metaData']['customField']].name };
               obj.push(data);
              });
             result['results'] = obj;
          }
          var index = this.options.findIndex(ele => ele.name === result.results[0].name);
          if (index == -1) {
            this.options = this.options.concat(result.results);
          }
          this.options = this.options
                            .concat(result.results)
                            .filter((val, index, array) => array.findIndex(opt => (opt.id === val.id)) === index);
          this.setParamsForFilteringData();
          if (this.isMetaDataId && this.data) {
            let filterIdsArr = [];
            this.metaData.map(id => {
              let res = result.results.find(o => o.id === id);
              filterIdsArr.push(res[this.fields.metaData.param]);
            });
            this.data.includeControlValues = filterIdsArr;
            this.data.existingValue = 'true';
            this.isMetaDataId = false;
            this.valueChange.emit(this.data);
          }
          this.fetchDropdOwnData = true;
          this.fetchSearchData = true;
        } else {
          this.fetchDropdOwnData = true;
          this.fetchSearchData = true;
        }
        if (result['next'] !== null) {
          this.next += 10;
        } else {
          this.next = null;
        }
        this.cdr.detectChanges();
      }, error: (error: HttpErrorResponse) => {
        this.options = [];
        this.next = null;
        this.fetchDropdOwnData = true;
        this.fetchSearchData = true;
      }});
    }
  }

  setSearchFilterByKey() {
    if (this.fields.metaData && this.fields.metaData['filterByKey'] && this.fields.metaData['filterField']) {
      if (!this.form.controls[this.fields.metaData['filterByKey']]) {
        return;
      }
      const value = this.form.controls[this.fields.metaData['filterByKey']].value;
      if (value && value.hasOwnProperty('id')) {
        this.setParamsWithGetData({ [this.fields.metaData['filterField']]: value.id });
      }
      this.form.controls[this.fields.metaData['filterByKey']].valueChanges
        .pipe(startWith(1), pairwise()).subscribe(
          ([prevValue, selectedValue]) => {
            if (selectedValue) {
              if (!this.form['isEditForm']) {
                if (this.form.controls[this.fields.key].touched && this.form.controls[this.fields.key].dirty) {
                  this.updateValue(null);
                } else {
                  this.form.controls[this.fields.key].markAsTouched();
                }
              }
              if (!prevValue && typeof selectedValue === 'object') {
                this.setParamsWithGetData({ [this.fields.metaData['filterField']]: selectedValue['id'] });
              }
              if (prevValue && (typeof prevValue === 'object' && prevValue.id !== selectedValue.id) || (typeof prevValue === 'number' && prevValue !== selectedValue.id && prevValue !== 1)) {
                this.updateValue(null);
              }
              if ((prevValue === 1) || (prevValue && selectedValue && prevValue.hasOwnProperty('id')
                && selectedValue.hasOwnProperty('id') && prevValue.id !== selectedValue['id'])) {
                this.setParamsWithGetData({ [this.fields.metaData['filterField']]: selectedValue['id'] });
                if (selectedValue && !selectedValue.hasOwnProperty('id') && !isNaN(selectedValue)) {
                  this.setParamsWithGetData({ [this.fields.metaData['filterField']]: selectedValue });
                }
              }
            }
          }
        );
    }
  }

  setSearchFilterByLocalStorageKey() {
    if (this.fields.metaData && this.fields.metaData['localStorageKey'] && this.fields.metaData['localStorageKeyField']) {
      this.next = 0;
      if (this.fields.metaData['checkFromSessionStorage'] && this.fields.metaData['wizardLookSessionStorageKey']) {
        let storageKey = this.fields.metaData['wizardLookSessionStorageKey']
        let id = JSON.parse(sessionStorage.getItem(storageKey))[this.fields.metaData['localStorageKey']];
        this.params[this.fields.metaData['localStorageKeyField']] = typeof id == 'object' ? id?.id : id;
      } else {
        this.params[this.fields.metaData['localStorageKeyField']] = localStorage.getItem(this.fields.metaData['localStorageKey']);
      }
      if (this.params[this.fields.metaData['localStorageKeyField']] !== null) {
        this.getData();
      }
    }
  }

  onKeyUp(searchTextValue: string) {
    this.subject.next(searchTextValue);
  }

  search(search) {
    this.searchText = Utility.getUrlasciiEnoded(search);
    if (!this.searchText) {
      this.params[this.searchParam] = '';
    }
    this.options = [];
    this.next = 0;
    if (this.options.length === 0) {
      this.fetchSearchData = false;
      this.getData();
    }
  }

  updateValue(val) {
    this.form.controls[this.fields.key].setValue(val);
    this.form.controls[this.fields.key].markAsDirty();
  }

  excludeValueFromFields(data) {
    if (this.fields.metaData.param in data) {
      let excludedata = { 'filterName': this.fields.key, 'excludeControlValues': [data[this.fields.metaData.param]] };
      this.valueChange.emit(excludedata);
    } else {
      let excludedata = { 'filterName': this.fields.key, 'excludeControlValues': [data.id] };
      this.valueChange.emit(excludedata);
    }
  }

  setValue(value) {
    let val = [];
    if (this.form.controls[this.fields.key].value) {
      val = [...this.form.controls[this.fields.key].value];
    }
    const index = val.findIndex(v => v.id === value.id);
    if (index > -1) {
      const valueUnchecked = val[index];
      val.splice(index, 1);
      const textareaIndex = this.textareaTags.findIndex(v => v.id === value.id);
      if (textareaIndex > -1) {
        this.textareaTags.splice(textareaIndex, 1);
      }
      this.excludeValueFromFields(valueUnchecked);
    } else {
      val.push(value);
      const idArr = val.map(el => el[this.fields.metaData.param]);
      let excludedata = { 'filterName': this.fields.key, 'includeControlValues': idArr };
      if (this.scrollBottom) {
        this.scrollBottom.nativeElement.scrollTop = this.scrollBottom.nativeElement.scrollHeight;
      }
      this.valueChange.emit(excludedata);
    }
    this.updateValue(val);
    if (this.fields['metaData'] && this.fields['metaData']['isRightPane']) {
      setTimeout(() => {
        this.calculateTagsShowAble();
      }, 1500);
    } else {
      this.calculateTagsShowAble();
    }
    this.form.controls[this.fields.key].markAsTouched();
  }

  isSelect(id) {
    if (id) {
      const index = this.valueDropDown.findIndex(v => v.id === id);
      if (index > -1) {
        return true;
      }
    }
    return false;
  }

  delete(id) {
    let val = [];
    if (this.form.controls[this.fields.key].value) {
      val = this.form.controls[this.fields.key].value;
    }
    const index = val.findIndex(v => v.id === id);
    this.excludeValueFromFields(val[index]);

    const textareaIndex = this.textareaTags.findIndex(v => v.id === id);
    if (textareaIndex > -1) {
      this.textareaTags.splice(textareaIndex, 1);
    }
    val.splice(index, 1);
    this.updateValue(val);
    this.calculateTagsShowAble();
    this.form.controls[this.fields.key].markAsTouched();
    this.form.controls[this.fields.key].markAsDirty();
  }

  refreshDropdownData() {
    this.show = false;
    this.search('');
  }

  selectAll(event: any) {
    let val = [];

    if (event.target.checked) {
      val = [...this.allOptions];
      const idArr = val.map(el => el[this.fields.metaData.param]);
      let excludedata = { 'filterName': this.fields.key, 'includeControlValues': idArr };
      if (this.scrollBottom) {
        this.scrollBottom.nativeElement.scrollTop = this.scrollBottom.nativeElement.scrollHeight;
      }
      this.valueChange.emit(excludedata);
    } else {
      this.textareaTags = [];
      this.valueDropDown.forEach(el => {
        this.excludeValueFromFields(el);
      });
    }
    
    this.updateValue(val);
    if (this.fields['metaData'] && this.fields['metaData']['isRightPane']) {
      setTimeout(() => {
        this.calculateTagsShowAble();
      }, 1500);
    } else {
      this.calculateTagsShowAble();
    }
    this.form.controls[this.fields.key].markAsTouched();
  }

  get selectAllValue() {
    return this.allOptions.length > 0 && this.allOptions.length == this.valueDropDown.length;
  }

  appendFieldInDropdownData(data) {
    if (this.fields && this.fields.hasOwnProperty('metaData') && this.fields['metaData'].hasOwnProperty('appendData') && this.fields['metaData']['appendData']) {
      if (data && this.fields['metaData'].hasOwnProperty('appendField')) {
        data = this.getAppendedData(data, this.fields['metaData']['appendField']);
      }
    }
  }

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('multi-select-typehead-scroll');
    if (Math.round(obj.scrollTop) === (obj.scrollHeight - obj.offsetHeight) && Math.round(obj.scrollTop) !== 0) {
      this.getData();
    }
  }

  setDefaultLoggedInUser() {
    if (this.fields && this.fields.metaData && this.fields.metaData['setDefaultLoggedInOrgUser'] && !this.form['isEditForm']) {
      this.service.getBaseURL(eval(this.fields.metaData?.["url"])).subscribe(salesPerson => {
        if (salesPerson.results.length) {
          this.form.controls[this.fields.key].setValue([salesPerson.results?.[0]]);
        }
      });
    }
  }

  ngOnDestroy(): void {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
}
