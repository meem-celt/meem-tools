import { Component, OnInit, Input, AfterViewInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-multi-select-checkbox',
  templateUrl: './multi-select-checkbox.component.html',
  styleUrls: ['./multi-select-checkbox.component.scss']
})
export class MultiSelectCheckboxComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;

  data: any;
  excludeDays: false;
  id_list = [];
  selectedItems: {} = {};

  constructor(private service: ApiService) { }

  ngAfterViewInit() {
    this.getData();
  }

  getData() {
    this.service.getTypeHeadSearch(this.fields['url']).subscribe((result) => {
      if (this.fields.key === 'days') {
        this.data = result.results;
      } else {
        this.data = result;
      }
    });
  }

  checkIfAlreadySelected(id) {

  }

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

  disableForm(event) {
    if (event.target.checked) {
      this.form.disable();
    } else {
      this.form.enable();
    }
  }

}
