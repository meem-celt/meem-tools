import { Component, AfterViewInit, Input, ViewChild, ElementRef, HostListener, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-value-part',
  templateUrl: './value-part.component.html',
  styleUrls: ['./value-part.component.scss']
})
export class ValuePartComponent {
  @Input() fields: any;
  @Input() form: FormGroup;
  @Output() valueChange = new EventEmitter();
  @ViewChild('dropDown', { static: false }) dropDown: ElementRef;
  @ViewChild('valueFeildArea', { static: false }) valueFeildArea: ElementRef;
  show = false;
  options = [];
  searchText: string = '';

  valueDropDown = [];
  textareaTags = [];
  data;
  params = {};
  isMetaDataId = false;
  metaData = [];
  @Output() dayChange = new EventEmitter();
  @Output() dayRemove = new EventEmitter();
  dropDownOpen = false;
  isSearchFocused = false;
  isFocused = false;
  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    this.getData();
    if (this.form.controls[this.fields.key].value) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
    }
    this.form.controls[this.fields.key].valueChanges.subscribe((result) => {
      this.valueDropDown = result;
    });
    this.calculateTagsShowAble();
    this.cdr.detectChanges();
  }

  calculateTagsShowAble() {
    if(this.valueFeildArea.nativeElement) {
      const textareaWidth = (this.valueFeildArea.nativeElement.clientWidth - (7*10) - 10);
      this.valueDropDown.forEach(el => {
        let width = (this.textareaTags.length * 31) + (this.textareaTags.map(el => el.name).join("").length * 8);
        const index = this.textareaTags.findIndex(v => v.id === el.id);
        if (index == -1) {
          if (el.hasOwnProperty("name")) {
            const nameLength = (el.name.length * 4);
            width += nameLength;
            if (textareaWidth > width && index == -1) {
              this.textareaTags.push(el);
            }
          }
        }
      });
    }
  }

  pushDataIntoDropdown(data) {
    data.forEach(element => {
      let exist = this.options.findIndex(o => o.id === element.id);
      if (exist <= -1) {
        this.options.push(element);
      }
    });
  }

  @HostListener('document:mousedown', ['$event'])
  onGlobalClick(event): void {
    if (this.dropDown && !this.dropDown.nativeElement.contains(event.target)) {
      this.show = false;
    } else {
        if (this.form && this.form['key']) {
          this.params['key_id'] = this.form['key']['newKey'];
          if (this.form['key']['newKey'] !== this.form['key']['oldKey']) {
           this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(this.params)).subscribe((result) => {
              if (typeof (this.options) === 'object') {
                this.options = this.options.filter(o => result.results.some(({ id, name }) => o.id !== id && o.name !== o.name));        
                this.pushDataIntoDropdown(result.results);       
              }
              else {
                this.options = result.results;
              }
            });
          } else {
            this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(this.params)).subscribe((result) => {
              this.pushDataIntoDropdown(result.results);
            });
          }
        }
    }
  }

  getValue() {
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      if (!this.valueDropDown) {
        this.valueDropDown = this.form.controls[this.fields.key].value;
      }
      return this.valueDropDown['name'];
    } else {
      return this.fields.placeHolder;
    }
  }

  getData() {
    const ids = this.valueDropDown.map((element) => {
      return element['id'];
    })
    if (this.searchText) {
      this.params['search'] = this.searchText;
    }
    if (this.fields.key === "values") {
      if (this.form.controls['key'] && this.form.controls['key'].value && this.form.controls['key'].value != '') {
        this.params['key_id'] = this.form.controls['key'].value.id;
        this.form['key'] = { 'newKey': this.form.controls['key'].value.id, 'oldKey': this.form.controls['key'].value.id };
      } else {
        // if no key is selected, value dropdown is empty
        this.params['key_id'] = 'none';
      }
    }

    if(this.params['key_id'] !== 'none') {
      this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(this.params)).subscribe((result) => {
        this.options = result.results;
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
      });
    }
  }

  search(search) {
    this.searchText = search;
    if (!this.searchText) {
      this.params['search'] = '';
    }
    this.getData();
  }

  updateValue(val) {
    this.form.controls[this.fields.key].setValue(val);
    this.getData();
  }

  setValue(value) {
    // const index = this.valueDropDown.findIndex(v => v.id === value.id);
    // if (index > -1) {
    //   return;
    // }
    let val = [];
    if (this.form.controls[this.fields.key].value) {
      val = this.form.controls[this.fields.key].value;
    }
    const index = val.findIndex(v => v.id === value.id);
    if (index > -1) {
      val.splice(index, 1);
      const textareaIndex = this.textareaTags.findIndex(v => v.id === value.id);
      if (textareaIndex > -1) {
        this.textareaTags.splice(textareaIndex, 1);
      }
    } else {
      this.dayChange.emit(value);
      val.push(value);
    }
    this.updateValue(val);
    this.calculateTagsShowAble();
  }

  isSelect(id) {
    const index = this.valueDropDown.findIndex(v => v.id === id);
    if (index > -1) {
      return true;
    }
    return false;
  }

  delete(id) {
    let val = [];
    if (this.form.controls[this.fields.key].value) {
      val = this.form.controls[this.fields.key].value;
    }
    const index = val.findIndex(v => v.id === id);
    const textareaIndex = this.textareaTags.findIndex(v => v.id === id);
    if (textareaIndex > -1) {
      this.textareaTags.splice(textareaIndex, 1);
    }
    val.splice(index, 1);
    this.updateValue(val);
  }

  refreshDropdownData() {
    this.show = false;
    this.search(' ');
  }

}
