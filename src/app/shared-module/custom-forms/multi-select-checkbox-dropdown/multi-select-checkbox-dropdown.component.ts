import { Component, Input, HostListener, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { FormGroup }        from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-multi-select-checkbox-dropdown',
  templateUrl: './multi-select-checkbox-dropdown.component.html',
  styleUrls: ['./multi-select-checkbox-dropdown.component.scss']
})
export class MultiSelectCheckboxDropdownComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  // @Input() key_mapping;
  @ViewChild('dropDown', {static: false}) dropDown: ElementRef;
  options: any;

  id_list = [];

  valueDropDown: {};
  selectedItems: {} = {};

  constructor(private service: ApiService) { }

  ngAfterViewInit() {
    this.search('');
    this.fields["queryOperator"] = "__in"

    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (val==null){
        for (var key in this.selectedItems) {
          delete this.selectedItems[key];
        }
      }
    });
  }

  search(search) {
    this.service.getTypeHeadSearch(this.fields.url + 'search=' + search).subscribe((result) => {
      this.options = result.results;
    });
  }

  checkIfAlreadySelected(object_id) {
    if (object_id in this.selectedItems){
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
}
