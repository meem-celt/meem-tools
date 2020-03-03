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
  constructor(private service: ApiService) { }

  ngAfterViewInit() {
  }

  getData() {
    this.service.getTypeHeadSearch(this.fields['url']).subscribe((result) => {
      this.data = result;
    });
  }

  checkIfAlreadySelected(id) {

  }

  updateSelection(event, object_id) {
  };

}
