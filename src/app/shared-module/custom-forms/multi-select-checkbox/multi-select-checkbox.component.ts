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
  excludeTimeId = 'excludeTimeId';
  id_list = [];
  selectedItems: {} = {};

  constructor(private service: ApiService) { }

  ngAfterViewInit() {
    this.getData();
  }

  getData() {
    this.service.getTypeHeadSearch(this.fields['url']).subscribe((result) => {
      if (this.fields.key === 'weekDays') {
        this.data = result.results;
      } else {
        this.data = result;
      }
    });

    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if (!val && this.fields.key === 'weekDays') {
        console.log(this.form)
        this.id_list.forEach(element => {
          this.selectedItems[element] = false;
        });
        this.id_list = [];
      }
    });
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
    this.form.controls['days'].setValue(this.id_list.toString());
  };

  disableForm(event) {
    if (event.target.checked) {
      this.form.disable();
    } else {
      this.form.enable();
    }
  }

}
