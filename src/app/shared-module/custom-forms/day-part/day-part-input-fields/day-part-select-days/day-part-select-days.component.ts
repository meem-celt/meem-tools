import { Component, AfterViewInit, Input, ViewChild, ElementRef, HostListener, ChangeDetectorRef, Output, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-day-part-select-days',
  templateUrl: './day-part-select-days.component.html',
  styleUrls: ['./day-part-select-days.component.scss']
})
export class DayPartSelectDaysComponent  {
  @Input() fields: any;
  @Input() form: FormGroup;
  @Output() valueChange = new EventEmitter();
  @ViewChild('dropDown', { static: false }) dropDown: ElementRef;
  @ViewChild('dayArea', { static: false }) dayArea: ElementRef;
  show = false;
  options;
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
  fetchDropdOwnData = false;
  private subject: Subject<any> = new Subject();
  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) {
  }

  ngOnInit() {
    this.subject.pipe(debounceTime(500)).subscribe(searchTextValue => {
      this.searchText = searchTextValue.target.value;
    });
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
    this.cdr.detectChanges();
  }
  
  calculateTagsShowAble() {
    if(this.dayArea.nativeElement) {
      const textareaWidth = (this.dayArea.nativeElement.clientWidth - (7*10) - 10);
    this.valueDropDown.forEach(el => {
      let width = (this.textareaTags.length * 31) + (this.textareaTags.map(el=>el.name.substring(0,3)).join("").length * 16);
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
    const ids = this.valueDropDown.map((element) => {
      return element['id'];
    })
    if (this.searchText) {
      this.params['search'] = this.searchText;
    }
    let urlArr = [
      {
        id: 0,
        name: "MONDAY"
      },
      {
        id: 1,
        name: "TUESDAY"
      },
      {
        id: 2,
        name: "WEDNESDAY"
      },
      {
        id: 3,
        name: "THURSDAY"
      },
      {
        id: 4,
        name: "FRIDAY"
      },
      {
        id: 5,
        name: "SATURDAY"
      },
      {
        id: 6,
        name: "SUNDAY"
      }
    ]
    this.options = urlArr;
    this.valueDropDown = this.form.controls[this.fields.key].value;
    this.fetchDropdOwnData = true;
    if (this.isMetaDataId && this.data) {
      let filterIdsArr = [];
      this.metaData.map(id => {
        let res = urlArr.find(o => o.id === id);
        filterIdsArr.push(res[this.fields.metaData.param]);
      });
      this.data.includeControlValues = filterIdsArr;
      this.data.existingValue = 'true';
      this.isMetaDataId = false;
      this.valueChange.emit(this.data);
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
    let val = [];
    if (this.form.controls[this.fields.key].value) {
      val = this.form.controls[this.fields.key].value;
    }
    const index = val.findIndex(v => v.id === value.id);
    if (index > -1) {
      val.splice(index, 1);
      this.dayRemove.emit(value.name);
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
    const indexTextareaTags = this.textareaTags.findIndex(v => v.id === id);
    if(this.fields.key === 'days') {
      const item = val.filter(o => o.id === id);
      this.dayRemove.emit(item[0].name);
    }
    val.splice(index, 1);
    this.textareaTags.splice(indexTextareaTags, 1);
    this.updateValue(val);
  }

  getFilterCount(filterData) {
    const length = filterData[0] !== -1 ? filterData.length : 0;
    return length;
  }
}