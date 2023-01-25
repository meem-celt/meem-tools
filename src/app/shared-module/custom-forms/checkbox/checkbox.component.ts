import { AfterViewInit, ChangeDetectorRef, Component, Input } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-checkbox',
  templateUrl: './checkbox.component.html',
  styleUrls: ['./checkbox.component.scss']
})
export class CheckboxComponent implements AfterViewInit {

  @Input() fields: any;
  @Input() form: UntypedFormGroup;

  options: any[];
  urlId: any;
  selectedOptions = [];
  initialLoad: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private service: ApiService,
    private cdr: ChangeDetectorRef
  ) { }

  ngAfterViewInit() {
    this.route.params.subscribe(params => {
      if ('id' in params) {
        this.urlId = params["id"];
      }
    });
    this.getOptions();
  }

  getOptions() {
    this.options = [];
    this.service.getBaseURL(this.fields.url).subscribe(result => {
      if (this.fields["metaData"] && this.fields["metaData"]["showAll"]) {
        this.options.push({ id: 0, name: 'All', label: 'Override All' });
      }
      this.options = this.options.concat(result['results']);
      if (this.fields["metaData"] && this.fields["metaData"]["url"]) {
        this.setOptions();
      } else {
        this.form.controls[this.fields.key].value && this.form.controls[this.fields.key].value.forEach(item => {
          this.selectedOptions.push(item);
          this.setValue(item);
        })
      }
      this.cdr.detectChanges();
    });
  }

  setOptions() {
    let params = '?fields=' + this.options.map(item => item.name).slice(1).join(',');
    this.service.getBaseURL(this.fields["metaData"]["url"] + this.urlId + '/' + params).subscribe(result => {
      Object.keys(result).forEach(key => {
        if (result[key]) {
          this.selectedOptions.push(key);
          this.setValue(key);
        }
      })
      /* If all options are selected */
      if (this.selectedOptions.length === this.options.length - 1) {
        this.selectedOptions.push(this.options[0]['name']);
        this.setValue(this.options[0]);
      }
    })
  }

  setValue(option) {
    if (option.id !== 0) {
      if (this.selectedOptions.includes(option['name'] ? option['name'] : option)) {
        this.selectedOptions = this.selectedOptions.filter(opt => (opt !== option.name && opt !== "All"));
      } else {
        this.selectedOptions.push(option['name'] ? option['name'] : option)
      }
      /* If all options are selected */
      if (this.selectedOptions.length === this.options.length - 1) {
        this.selectedOptions.push(this.options[0]['name']);
      }
    } else if (option.id === 0) {
      if ((this.selectedOptions.length < this.options.length - 1)) {
        this.selectedOptions = this.options.map(opt => opt.name);
      }
      else if (this.selectedOptions.includes("All") && !this.initialLoad) {
        // Uncheck case.
        this.selectedOptions = [];
      } else {
        this.initialLoad = false;
      }
    }
    /* If you want to emit name and not id for options, set useName in metadata */
    this.form.controls[this.fields.key].setValue(this.selectedOptions);
    this.form.controls[this.fields.key].markAsDirty();
    this.form.controls[this.fields.key].markAsTouched();
  }

}
