import { Component, Input, SimpleChanges, AfterViewInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-multi-select-checkbox-dropdown-small',
  templateUrl: './multi-select-checkbox-dropdown-small.component.html',
  styleUrls: ['./multi-select-checkbox-dropdown-small.component.scss']
})
export class MultiSelectCheckboxDropdownSmallComponent implements AfterViewInit {

  @Input() fields: any;
  @Input() form: FormGroup;
  @ViewChild('scrollMe') private myScrollContainer: ElementRef;
  @ViewChild('name') private inputField: ElementRef;

  data: any;
  options: any[] = [];
  firstOption: Options;
  offset: number = 0;
  maxCheckAble: number;
  height: string = '';

  searchTerm = '';

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) { }


  ngOnChanges(changes: SimpleChanges) {
    this.firstOption = changes.fields.currentValue.options;
    this.maxCheckAble = changes.fields.currentValue.maxCheckAble;
    this.searchTerm = '';
    this.options = [];
    if (this.inputField) {
      this.inputField.nativeElement.value = '';
    }
    this.offset = 0;
    this.getData();
  }

  ngAfterViewInit() {
    if (this.fields.options) {
      // if component is toggle b/w two graphs, do not set default value
      if (!this.fields['toggle']) {
        this.form.controls[this.fields.key].setValue([{ 'id': 0, 'name': 'All' }]);
      }
    }
    this.firstOption = this.fields.options;
    this.maxCheckAble = this.fields.maxCheckAble;
    this.getHeight();
    this.getData();
  }

  getHeight() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("fieldHeight")) {
      this.height = this.fields.metaData['fieldHeight'];
      this.cdr.detectChanges();
    }
  }

  getData() {
    if (this.searchTerm) {
      this.service.getTypeHeadSearch(this.fields.url + 'search=' + this.searchTerm + '&limit=10&start=' + this.offset).subscribe((result) => {
        if (this.offset === 0) {
          this.options = [];
          this.options.push.apply(this.options, [...result.results]);
        } else {
          this.options.push.apply(this.options, [...result.results]);
        }
      });
    } else {
      this.service.getTypeHeadSearch(this.fields.url + 'limit=10&start=' + this.offset).subscribe((result) => {
        if (this.offset === 0) {
          this.options = [];
          this.options.push.apply(this.options, [...result.results]);
        } else {
          this.options.push.apply(this.options, [...result.results]);
        }
        if (this.firstOption && this.offset === 0) {
          this.options.splice(0, 0, this.firstOption);
        }
      });
    }
  }

  search(text) {
    setTimeout(() => {
      this.searchTerm = text;
      this.offset = 0;
      this.getData();
    }, 500);
  }

  isChecked(id) {
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      const data = this.form.controls[this.fields.key].value;
      if (data.findIndex(x => x.id === id) !== -1) {
        return true;
      }
    }
    return false;
  }

  removeFirstData(data) {
    let index = data.findIndex(x => x.id === this.firstOption.id);
    if (index !== -1) {
      data.splice(index, 1);
    }
    return data;
  }

  setValue(opt: Options, event) {
    let data: Options[] = [];
    if (event.target.checked) {
      if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
        data = this.form.controls[this.fields.key].value;
      }
      if (opt.id === this.firstOption['id']) {
        data = [];
        data.push(opt);
        this.form.controls[this.fields.key].setValue(data);
      } else {
        data = this.removeFirstData(data);
        if (data.length < this.maxCheckAble) {
          data.push(opt);
          this.form.controls[this.fields.key].setValue(data);
        } else {
          data.splice(0, 1);
          data.push(opt);
          this.form.controls[this.fields.key].setValue(data);
        }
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
    this.checkForUserInput(event);
  }

  // Function to Check Whether User has Entered Value
  checkForUserInput(event: any) {
    if (this.form.controls[this.fields.key].value.length < 1 || !event.target.value) {
      if (this.fields.showIsRequired) {
        this.form.setErrors({ 'customError': 'This is a mandatory field' });
        this.form.controls[this.fields.key].setErrors({ 'customError': 'This is a mandatory field' });
      }
    }
  }
  // Lazyload Callback
  onScroll(event) {
    let element = this.myScrollContainer.nativeElement;
    let atBottom = Math.round(element.scrollHeight - element.scrollTop) === element.clientHeight;
    if (atBottom) {
      this.offset += 10;
      this.getData();
    }
  }
}

export class Options {
  id: number;
  name: string;
}