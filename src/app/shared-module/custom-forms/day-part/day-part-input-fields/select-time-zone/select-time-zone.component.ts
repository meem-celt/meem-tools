import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-select-time-zone',
  templateUrl: './select-time-zone.component.html',
  styleUrls: ['./select-time-zone.component.scss']
})
export class SelectTimeZoneComponent implements OnInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  options: any;

  constructor(private service: ApiService) { }

  ngOnInit() {
    this.getData();
  }

  getData() {
    this.service.getTypeHeadSearch(this.fields['url']).subscribe((result) => {
      this.options = result.results;
      if (this.fields.metaData['name']) {
        this.options.map(el => {
          el.value = el.name;
          el.name =  el.name.concat("'s" + this.fields.metaData['name'])});
      }
    });
  }

  setValue(option) {
    this.form.controls[this.fields.key].setValue(option);
  }
}
