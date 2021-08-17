import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-label-tooltip',
  templateUrl: './label-tooltip.component.html',
  styleUrls: ['./label-tooltip.component.scss']
})
export class LabelTooltipComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  data = {};

  constructor(private service: ApiService) { }

  ngAfterViewInit(): void {
    this.appendText();
  }

  appendText() {
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty('appendText')) {
      let value;
      switch (this.fields.metaData['appendText']['type']) {
        case "localStorage":
          value = JSON.parse(localStorage.getItem(this.fields.metaData['appendText']['storageKey']));
          break;
        case "sessionStorage":
          value = JSON.parse(sessionStorage.getItem(this.fields.metaData['appendText']['storageKey']));
          break;
        case "form":
          value =this.form.controls[this.fields.metaData['appendText']['key']].value;
          break;
      }
      
      if (!value) {
        return;
      }

      if (this.fields.metaData['appendText'].hasOwnProperty('key') && this.fields.metaData['appendText']['key']) {
        value = value[this.fields.metaData['appendText']['key']];
      }
      if (value.hasOwnProperty("id")) {
        value = value['id'];
      }
      switch (this.fields.metaData['appendText']['appendType']) {
        case "baseURL":
          const url = eval(this.fields.metaData['appendText']['url']);
          const hasKeys = this.fields.metaData['appendText']['responseKeyCheck'];
          this.service.getBaseURL(url).subscribe(result => {
            if (result && Object.keys(result).every(el => hasKeys.includes(el))) {
              this.data = result;
            }
          });
          break;
      }
    }
  }


  get tooltipText() {
    if (this.fields && this.fields.hasOwnProperty('metaData') && this.fields.metaData.hasOwnProperty('labelTooltip') 
            && Object.keys(this.data).length > 0 && Object.keys(this.data).every(key => this.data[key])) {
      return eval(this.fields.metaData.labelTooltip);
    } else if(!this.fields.metaData.hasOwnProperty('appendText')) {
      return this.fields.metaData.labelTooltip;
    }
    return null;
  }
}
