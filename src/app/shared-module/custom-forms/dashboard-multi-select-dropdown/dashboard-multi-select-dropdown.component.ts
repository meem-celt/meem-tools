import { Component, OnInit, Input, ViewChild, ElementRef } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-dashboard-multi-select-dropdown',
  templateUrl: './dashboard-multi-select-dropdown.component.html',
  styleUrls: ['./dashboard-multi-select-dropdown.component.scss']
})
export class DashboardMutliSelectDropdownComponent implements OnInit {
  @ViewChild('scroll') scrollContainer: ElementRef;
  @Input() fields: any;
  @Input() form: FormGroup;
  isExpanded = false;
  data: any;
  options = [];
  firstOption: any;
  searchText: string;
  selectedOptions = [];
  dataSubscription: Subscription;
  displayText = 'All';
  start = 0;
  loader = false;

  constructor(private api: ApiService) { }

  ngOnInit(): void {
    this.getData();
  }

  getData() {
    let params = {};
    params['length'] = 20;
    params['start'] = this.start;
    params['search'] = this.searchText;
    let url = this.fields.url.concat(this.api.toQueryParams(params)) + '&';
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.api.getBaseURL(url).subscribe(result => {
      this.options = [...this.options, ...result.results];
      this.start = result.next ? (this.start + 10) : -1;
      this.loader = false;
    });
  }

  search(text: string) {
    this.searchText = text;
    this.loader = true;
    this.options = [];
    this.getData();
  }

  isChecked(id: number) {
    let output = false;
    const data = [...this.selectedOptions];
    if (data.findIndex((x: any) => x.id === id) !== -1) {
      output = true;
    }
    return output;
  }

  setValue(opt: any, event: any) {
    let data = [...this.selectedOptions];
    if (event.target.checked) {
      data.push(opt);
    } else {
      let index = data.findIndex(x => x.id === opt.id);
      if (index > -1) {
        data.splice(index, 1);
      }
    }
    this.selectedOptions = [...data];
  }

  onScroll(event: any) {
    let element = event.target;
    let atBottom = Math.round(element.scrollHeight - element.scrollTop) === element.clientHeight;

    if (atBottom && this.start > -1) {
      this.getData();
    }
  }

  applyChanges() {
    this.form.controls[this.fields.key].setValue(this.selectedOptions);
    this.displayText = this.getDisplayText();
  }

  getDisplayText() {
    let values = this.form.controls[this.fields.key].value;
    if (values && values.length > 0) {
      if (values.length === 1) {
        return values[0]['name'];
      } else if (values.length > 1) {
        return `${values.length} options selected`;
      }
    } else {
      return 'All';
    }
  }
}
