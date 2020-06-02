import { Component, Input, HostListener, ViewChild, ElementRef, AfterViewInit, Output, EventEmitter } from '@angular/core';
import { FormGroup, FormArray } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-multi-select-checkbox-dropdown',
  templateUrl: './multi-select-checkbox-dropdown.component.html',
  styleUrls: ['./multi-select-checkbox-dropdown.component.scss']
})
export class MultiSelectCheckboxDropdownComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  @ViewChild('dropDown', { static: false }) dropDown: ElementRef;
  @ViewChild('scrollMe', { static: false }) private myScrollContainer: ElementRef;

  // options: any[] = [];

  id_list = [];
  show = false;
  options: any = [];

  valueDropDown: {};
  selectedItems: {} = {};

  searchTerm: string = '';
  offset: number = 0;

  constructor(private service: ApiService) { }

  ngAfterViewInit() {
    this.getData();
    this.fields["queryOperator"] = "__in"

    const val = this.form.controls[this.fields.key].value;
    if (val) {
      this.id_list = val.split(',');
      val.split(',').forEach(element => {
        this.selectedItems[element] = true;
      });
    }
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val == null) {
        this.selectedItems = {};
        this.id_list = [];
        for (var key in this.selectedItems) {
          delete this.selectedItems[key];
        }

      if (!val && this.fields.key === 'days') {
        this.id_list.forEach(element => {
          this.selectedItems[element] = false;
        });
        this.id_list = [];
      }

    });
  }

  search(search, onScroll = false) {
    this.searchTerm = search;
    this.service.getTypeHeadSearch(this.fields.url + 'search=' + this.searchTerm + '&limit=10&start=' + this.offset).subscribe((result) => {
      if (onScroll) {
        this.options.push.apply(this.options, [...result.results]);
      } else {
        this.options = [...result.results];
      }
    });
  }

  getData() {
    if (this.searchTerm === undefined || this.searchTerm === '') {
      this.service.getTypeHeadSearch(this.fields.url + '&limit=10&start=' + this.offset).subscribe((result) => {
        this.options.push.apply(this.options, [...result.results]);
      });
    } else {
      this.offset = 0;
      this.search(this.searchTerm, true);
    }
  }

  checkIfAlreadySelected(object_id) {
    if (object_id in this.selectedItems) {
      return this.selectedItems[object_id];
    }
    return false;
  };

  updateSelection(event, object_id) {
    if (event.target.checked) {
      this.id_list.push(object_id);
    } else {
      var index = this.id_list.indexOf(object_id);
      if (index !== -1) {
        this.id_list.splice(index, 1);
      }
    }
    this.selectedItems[object_id] = event.target.checked;
    this.form.controls[this.fields.key].setValue(this.id_list.toString());
  };

  onScroll(event) {
    let element = this.myScrollContainer.nativeElement;
    let atBottom = (element.scrollHeight - element.scrollTop) === element.clientHeight;
    if (atBottom) {
      this.offset += 10;
      this.getData();
    }
  }
}
