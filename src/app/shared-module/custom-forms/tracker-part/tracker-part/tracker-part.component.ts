import { Component, OnInit, AfterViewInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-tracker-part',
  templateUrl: './tracker-part.component.html',
  styleUrls: ['./tracker-part.component.scss']
})
export class TrackerPartComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;

  data: any;
  id_list = [];
  selectedItems: {} = {};
  valueDropDown;

  constructor(private service: ApiService) { }

  ngAfterViewInit() {
    this.getData();
  }

  getData() {
    this.service.getTypeHeadSearch(this.fields['url']).subscribe((result) => {
      if (result.results) {
        this.data = result.results.reverse();
        this.valueDropDown = this.data.filter(o => this.form.controls[this.fields.key].value.some(({ id, name }) => o.name === name));
        this.form.controls[this.fields.key].setValue(this.valueDropDown)
      }
    });

    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
    });
  }

  setValue(value) {
    let val = [];
    if (this.form.controls[this.fields.key].value) {
      val = this.form.controls[this.fields.key].value;
    }
    const index = val.findIndex(v => v.id === value.id);
    if (index > -1) {
      val.splice(index, 1);
      this.form.controls[this.fields.key].setValue(val);
    } else {
      val.push(value);
      this.form.controls[this.fields.key].setValue(val);
      console.log(this.form.controls[this.fields.key].value)
    }
  }

  isSelect(id) {
    const index = this.valueDropDown.findIndex(v => v.id === id);
    if (index > -1) {
      return true;
    }
    return false;
  }
}