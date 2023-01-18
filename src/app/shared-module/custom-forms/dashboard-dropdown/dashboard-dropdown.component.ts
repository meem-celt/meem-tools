import { Component, OnInit, Input, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-dashboard-dropdown',
  templateUrl: './dashboard-dropdown.component.html',
  styleUrls: ['./dashboard-dropdown.component.scss']
})
export class DashboardDropdownComponent implements OnInit {
  @ViewChild('dropdownList') dropdownList: ElementRef;
  @Input() form: UntypedFormGroup;
  @Input() fields: any;
  @Input() globalFilter = false;
  isExpanded = false;
  options = [];
  selectedOption = {};
  labelField = 'name';
  icon: string;
  initialLoad = false;

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    if (this.fields.metaData?.labelField) {
      this.labelField = this.fields.metaData.labelField;
    }
    if (this.fields.metaData?.icon) {
      this.icon = this.fields.metaData.icon;
    }
    this.getOptions();
  }

  getOptions() {
    this.api.getBaseURL(this.fields.url).subscribe(result => {
      if (result) {
        this.options = [...result]
        this.initialLoad = true;
        this.setDefaultValue();
      }
    });
  }

  setDefaultValue() {
    if (this.fields.metaData['defaultValue']) {
      let defaultValue = this.options.find(el => el[this.labelField] == this.fields.metaData['defaultValue']);
      if (defaultValue) {
        this.selectedOption = defaultValue;
        this.form.controls[this.fields.key].setValue(defaultValue);
        this.cdr.detectChanges();
      }
    }
  }

  handleOptionChange(option: any) {
    this.isExpanded = false;
    this.selectedOption = option;
    this.form.controls[this.fields.key].setValue(option);
  }

  onDropDownClick(event: any) {
    this.isExpanded = !this.isExpanded;
    let top: string, left: string, insetString: string;
    top = (event.clientY + 10) + 'px';
    left = 'calc(10rem + ' + (event.clientX - 139) + 'px)';
    // if (this.globalFilter) {
    //   top = (event.clientY + 10) + 'px';
    //   left = 'calc(10rem + ' + (event.clientX - 139) + 'px)';
    // } else {
    //   top = 'calc(' + event.clientY + 'px - 17rem)';
    //   left = 'calc(3rem + ' + (event.clientX - 139) + 'px)';
    // }
    insetString =`inset: ${top} auto auto ${left}`;
    setTimeout(() => {
      this.dropdownList.nativeElement.style = insetString;
      this.cdr.detectChanges();   
    }, 50);
  }
}
