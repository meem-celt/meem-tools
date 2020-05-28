import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-radio',
  templateUrl: './radio.component.html',
  styleUrls: ['./radio.component.scss']
})
export class RadioComponent implements OnInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  data: any;
  checkedValue;

  constructor(private service: ApiService) { }

  ngOnInit() {
    this.getData();
  }

  getData() {
    this.service.getTypeHeadSearch(this.fields['url']).subscribe((result) => {
      this.data = result.results;
      if (this.form.controls[this.fields.key].value) {
        this.checkedValue = this.form.controls[this.fields.key].value;
      }
    });
  }

  onItemChange(value) {
    this.form.controls[this.fields.key].setValue(value);
    this.checkedValue = this.form.controls[this.fields.key].value;
  }

}
