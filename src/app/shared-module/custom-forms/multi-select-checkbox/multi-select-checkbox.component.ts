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
  id_list = [];
  selectedItems: {} = {};

  constructor(private service: ApiService) { }

  ngAfterViewInit() {
    this.getData();
  }

  getData() {
    this.service.getTypeHeadSearch(this.fields['url']).subscribe((result) => {
      if(result.results) {
        this.data = result.results;
      }
    });

    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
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
    this.checkForUserInput();
  };

  setValue(value) {
    // const index = this.valueDropDown.findIndex(v => v.id === value.id);
    // if (index > -1) {
    //   return;
    // }
    // let val = [];
    // if (this.form.controls[this.fields.key].value) {
    //   val = this.form.controls[this.fields.key].value;
    // }
    // const index = val.findIndex(v => v.id === value.id);
    // if (index > -1) {
    //   val.splice(index, 1);
    //   const textareaIndex = this.textareaTags.findIndex(v => v.id === value.id);
    //   if (textareaIndex > -1) {
    //     this.textareaTags.splice(textareaIndex, 1);
    //   }
    // } else {
    //   this.dayChange.emit(value);
    //   val.push(value);
    // }
    // this.updateValue(val);
    // this.calculateTagsShowAble();
  }

  isSelect(id) {
    // const index = this.valueDropDown.findIndex(v => v.id === id);
    // if (index > -1) {
    //   return true;
    // }
    // return false;
  }

  // Function to Check Whether User has Entered Value
  checkForUserInput() {
    if (this.form.controls[this.fields.key].value.length < 1 || !event.target.value) {
      if (this.fields.showIsRequired) {
        this.form.setErrors({ 'customError': 'This is a mandatory field' });
        this.form.controls[this.fields.key].setErrors({ 'customError': 'This is a mandatory field' });
      }
    }
  }
}
