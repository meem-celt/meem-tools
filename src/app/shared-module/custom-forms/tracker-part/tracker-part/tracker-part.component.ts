import { Component, OnInit, AfterViewInit, Input, ChangeDetectorRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-tracker-part',
  templateUrl: './tracker-part.component.html',
  styleUrls: ['./tracker-part.component.scss']
})
export class TrackerPartComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: UntypedFormGroup;

  data: any;
  id_list = [];
  selectedItems: {} = {};
  valueDropDown;

  constructor(private service: ApiService, private cdr: ChangeDetectorRef) { }

  ngAfterViewInit() {
    this.getData();
    this.form.controls[this.fields.key].valueChanges.subscribe(val => {
      if(val) {
        this.valueDropDown = this.data.filter(o => val.some(({ id, name }) => o.name === name));
      } else {
        this.valueDropDown = [];
      }
    });
    this.cdr.detectChanges();
  }

  getData() {
    this.service.getTypeHeadSearch(this.fields['url']).subscribe((result) => {
      if (result.results) {
        this.data = result.results.reverse();
        this.valueDropDown = this.data.filter(o => this.form.controls[this.fields.key].value.some(({ id, name }) => o.name === name));
        this.form.controls[this.fields.key].setValue(this.valueDropDown);
      }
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