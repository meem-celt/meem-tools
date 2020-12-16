import { Component, Input, HostListener, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup }        from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';
import { type } from 'jquery';

@Component({
  selector: 'app-multi-select-checkbox-dropdown',
  templateUrl: './multi-select-checkbox-dropdown.component.html',
  styleUrls: ['./multi-select-checkbox-dropdown.component.scss']
})
export class MultiSelectCheckboxDropdownComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @ViewChild('dropDown') dropDown: ElementRef;
  @ViewChild('scrollMe') private myScrollContainer: ElementRef;


  show = false;
  options: any = [];

  searchTerm: string = '';
  offset: number = 0;
  setHeight: string = 'h40';

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    this.getHeight();
    this.addExtraOptions();
    this.setDefaultOption();
    this.getData();
    this.fields["queryOperator"] = "__in";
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

  setDefaultOption() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("defaultOption")) {
      this.form.controls[this.fields.key].setValue(this.fields.metaData['defaultOption']);
      this.cdr.detectChanges();
    }
  }

  search(search, onScroll = false) {
    this.searchTerm = search;
    this.offset = 0;
    this.getData();
  }

  getData() {
    if (this.searchTerm === undefined || this.searchTerm === '') {
      this.service.getTypeHeadSearch(this.fields.url + '&limit=10&start=' + this.offset).subscribe((result) => {
        if (this.offset === 0) {
          this.options = [];
          this.addExtraOptions();
          this.options.push.apply(this.options, [...result.results]);
        } else {
          this.options.push.apply(this.options, [...result.results]);
        }
      });
    } else {
      this.service.getTypeHeadSearch(this.fields.url + '&search=' + this.searchTerm + '&limit=10&start=' + this.offset).subscribe((result) => {
        if (this.offset === 0) {
          this.options = [];
          this.addExtraOptions();
          this.options.push.apply(this.options, [...result.results]);
        } else {
          this.options.push.apply(this.options, [...result.results]);
        }
      });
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

  // Lazyload Callback
  onScroll(event) {
    let element = this.myScrollContainer.nativeElement;
    let atBottom = (element.scrollHeight - element.scrollTop) === element.clientHeight;
    if (atBottom) {
      this.offset += 10;
      this.getData();
    }
  }
}