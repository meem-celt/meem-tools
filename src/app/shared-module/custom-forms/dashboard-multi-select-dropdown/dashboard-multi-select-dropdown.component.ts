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
  url: string;
  dataSubscription: Subscription;
  displayText = 'All';

  constructor(private api: ApiService) { }

  ngOnInit(): void {
    this.url = this.fields.url.concat(this.api.toQueryParams({ limit: 20 }));
    this.getData();
  }

  getData() {
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.api.getTypeHeadSearch(this.url).subscribe(result => {
      this.options.concat(result.results);
      this.url = result.next;
    });
  }

  search(text: string) {
    this.url = this.fields.url.concat(this.api.toQueryParams({ limit: 20, search: text }));
    this.options = [];
    this.getData();
  }

  isChecked(id: number) {
    let output = false;
    if (this.form.controls[this.fields.key] && this.form.controls[this.fields.key].value) {
      const data = this.form.controls[this.fields.key].value;
      if (data.findIndex((x: any) => x.id === id) !== -1) {
        output = true;
      }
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
    this.displayText = this.getDisplayText();
  }

  onScroll(event: any) {
    console.log(event);
    let element = this.scrollContainer.nativeElement;
    let atBottom = Math.round(element.scrollHeight - element.scrollTop) === element.clientHeight;

    if (atBottom && this.url) {
      this.getData();
    }
  }

  applyChanges() {
    this.form.controls[this.fields.key].setValue(this.selectedOptions);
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
