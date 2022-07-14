import { Component, AfterViewInit, Input, ViewChild, ElementRef, HostListener, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-value-part',
  templateUrl: './value-part.component.html',
  styleUrls: ['./value-part.component.scss']
})
export class ValuePartComponent {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;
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
  dropDownOpen = false;
  @ViewChild('scrollBottom') private scrollBottom: ElementRef;
  fetchDropdOwnData = false;
  next = 0;
  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    this.getData();
    if (this.form.controls[this.fields.key].value) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
    }
    this.form.controls[this.fields.key].valueChanges.subscribe((result) => {
      this.valueDropDown =  result ? result : [];
      this.textareaTags = this.textareaTags.length !== 0 ? this.textareaTags.filter(o => this.valueDropDown.some(({ id, name }) => o.id === id )) : this.valueDropDown;
      if(!result) {
        this.textareaTags = [];
      }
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
      if (!this.show) {
        this.fetchDropdOwnData = false;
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
    if (this.next !== null) {
      this.params['start'] = this.next;
    }
  //  if (this.searchText) {
      this.params['search'] = this.searchText;
   // }
    if (this.fields.key === "values") {
      if (this.form.controls['key'] && this.form.controls['key'].value && this.form.controls['key'].value != '') {
        this.params['key_id'] = this.form.controls['key'].value.id;
        this.form['key'] = { 'newKey': this.form.controls['key'].value.id, 'oldKey': this.form.controls['key'].value.id };
      } else {
        // if no key is selected, value dropdown is empty
        this.params['key_id'] = 'none';
      }
    }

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
          if (result['next'] !== null) {
            this.next += 10;
          } else {
            this.next = null;
          }
          this.fetchDropdOwnData = true;
          this.cdr.detectChanges();
        });
      } else {
        this.service.getTypeHeadSearch(this.fields.url + this.service.toQueryParams(this.params)).subscribe((result) => {
          this.options = [];
          if(this.params['search']) {
            this.options = result.results;
          } else{
            this.pushDataIntoDropdown(result.results);
          }

          this.fetchDropdOwnData = true;
          if (result['next'] !== null) {
            this.next += 10;
          } else {
            this.next = null;
          }
          this.cdr.detectChanges();
        });
      }
    }
  }

  search(search) {
    this.searchText = search;
    this.next = 0;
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
      this.cdr.detectChanges();
      this.scrollBottom.nativeElement.scrollTop = this.scrollBottom.nativeElement.scrollHeight;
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

  @HostListener('scroll')
  scroll() {
    let obj = document.getElementById('multi-select-typehead-scroll');
    let objScrollHeight = Math.round((obj.scrollTop) * 100) / 100;
    if ((objScrollHeight) === (obj.scrollHeight - obj.offsetHeight) && objScrollHeight !== 0) {
      this.getData();
    }
  }
}