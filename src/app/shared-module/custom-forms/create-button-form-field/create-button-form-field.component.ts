import { AfterViewInit, Component, Input, ChangeDetectorRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-create-button-form-field',
  templateUrl: './create-button-form-field.component.html',
  styleUrls: ['./create-button-form-field.component.scss']
})
export class CreateButtonFormFieldComponent implements AfterViewInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  showButton = false;
  config: createButtonFieldInterface;

  constructor(private cdr: ChangeDetectorRef) { }

  ngAfterViewInit(): void {
    this.getConfig();
    this.cdr.detectChanges();
  }

  getConfig() {
    const keys = ['name', 'key', 'paramsName'];
    if (this.fields.metaData && this.fields.metaData.hasOwnProperty("createRightPane") 
          && keys.every(key => this.fields.metaData["createRightPane"].hasOwnProperty(key))) {
      this.showButton = true;
      this.config = this.fields.metaData["createRightPane"];
    }
  }

  onClickNavigate() {
    let url = window.location.href.split("?")[0];
    if (this.config['url']) {
      if (window.location.host.includes('localhost') || window.location.host.includes('127.0.0.1')) {
        url = '/' + this.config['url'] + "?" + this.config.paramsName + "=" + this.config.key;
      } else {
        url = window.location.protocol + "//" + window.location.host + '/' + environment.base_url + this.config['url'] + "?" + this.config.paramsName + "=" + this.config.key; 
      }
    } else {
      url += "?" + this.config.paramsName + "=" + this.config.key;
    }
    window.open(url, '_blank');
  }
}

export class createButtonFieldInterface {
  name: string;
  key: string;
  paramsName: string;
}
