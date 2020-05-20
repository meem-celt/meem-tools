import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-simple-dropdown',
  templateUrl: './simple-dropdown.component.html',
  styleUrls: ['./simple-dropdown.component.scss']
})
export class SimpleDropdownComponent implements OnInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  operatorValue;
  constructor() { }

  ngOnInit() {
    if(this.form.controls[this.fields.key].value === ''){
      this.form.controls[this.fields.key].setValue('IS');
    }
    this.operatorValue = this.form.controls[this.fields.key].value;
  }

  setOperator(event){
    const target = event.target || event.srcElement;
    this.operatorValue = target.innerHTML;
    this.form.controls[this.fields.key].setValue(target.innerHTML);
  }

}
