import { Component, OnInit, Input } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-dashboard-dropdown',
  templateUrl: './dashboard-dropdown.component.html',
  styleUrls: ['./dashboard-dropdown.component.scss']
})
export class DashboardDropdownComponent implements OnInit {
  @Input() fields: any;
  @Input() form: FormGroup;
  isExpanded = false;
  options = [];
  selectedOption = {};
  initialLoad = false;

  constructor(private api: ApiService) { }

  ngOnInit(): void {
    this.getOptions();
  }

  getOptions() {
    this.api.getBaseURL(this.fields.url).subscribe(result => {
      if (result && result.results) {
        this.options = [...result.results]
        if (!this.initialLoad) {
          this.setDefaultValue();
        }
      }
    });
  }

  setDefaultValue() {
    this.initialLoad = true;
    if (this.fields.metaData['default']) {
      this.selectedOption = this.fields.metaData['default'];
      this.form.controls[this.fields.key].setValue(this.fields.metaData['default']);
    }
  }

  handleOptionChange(option: any) {
    this.isExpanded = false;
    this.selectedOption = option;
    this.form.controls[this.fields.key].setValue(option);
  }
}
