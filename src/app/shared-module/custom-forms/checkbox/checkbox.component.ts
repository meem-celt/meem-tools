import { AfterViewInit, Component, Input, OnInit} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-checkbox',
  templateUrl: './checkbox.component.html',
  styleUrls: ['./checkbox.component.scss']
})
export class CheckboxComponent implements AfterViewInit {

  @Input() fields: any;
  @Input() form: FormGroup;

  options: any[];
  selectedOptions = [];

  constructor (
    private service: ApiService
  ) { }

  ngAfterViewInit() {
    this.getOptions();
    this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value.forEach(item => {
      this.selectedOptions.push(item);
    })
  }

  getOptions() {
    this.options = [];
    this.service.getBaseURL(this.fields.url).subscribe(result => {
      if (this.fields["metaData"] && this.fields["metaData"]["showAll"]) {
        this.options.push({ id: 0, name: 'All', label: 'Override All' });
      }
      this.options = this.options.concat(result['results']);
    });
  }

  setValue(option) {
    if (option.id !== 0) {
      if (this.selectedOptions.includes(option.name)) {
        this.selectedOptions = this.selectedOptions.filter(opt => (opt !== option.name && opt !== "All"));
      } else {
        this.selectedOptions.push(option.name)
      }
    } else if (option.id === 0) {
      if (this.selectedOptions.length < this.options.length - 1) {
        this.selectedOptions = this.options.map(opt => opt.name);
      } else {
        this.selectedOptions = [];
      }
    }
    /* If you want to emit name and not id for options, set useName in metadata */
    this.form.controls[this.fields.key].setValue(this.selectedOptions);
    this.form.controls[this.fields.key].markAsDirty();
    this.form.controls[this.fields.key].markAsTouched();
  }

}
