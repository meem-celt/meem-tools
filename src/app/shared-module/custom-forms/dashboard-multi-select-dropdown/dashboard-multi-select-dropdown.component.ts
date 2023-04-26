import { Component, Input, ChangeDetectorRef, ViewChild, ElementRef, OnInit } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { debounceTime, Subject, Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { UserService } from 'src/app/_services/user.service';

@Component({
  selector: 'app-dashboard-multi-select-dropdown',
  templateUrl: './dashboard-multi-select-dropdown.component.html',
  styleUrls: ['./dashboard-multi-select-dropdown.component.scss']
})
export class DashboardMutliSelectDropdownComponent implements OnInit {
  @ViewChild('dropdownList') dropdownList: ElementRef;
  @Input() form: UntypedFormGroup;
  @Input() fields: any;
  isExpanded = false;
  data: any;
  allOptions = [];
  options = [];
  firstOption: any;
  searchText = '';
  selectedOptions = [];
  dataSubscription: Subscription;
  displayText = 'All';
  start = 0;
  loader = true;
  selectAll: boolean;
  rightAlign = false;
  subject: Subject<string> = new Subject();
  isCheckedAll: boolean;
  pkKey = "id";
  params = {};

  constructor(private api: ApiService, private cdr: ChangeDetectorRef, private userService: UserService) { }

  ngOnInit(): void {
    this.subject.pipe(debounceTime(500)).subscribe(text => {
      this.searchText = text;
      this.loader = true;
      this.options = [];
      this.start = 0;
      this.getData();
    });
    setTimeout(() => {
      if (this.form.controls[this.fields.key].value) {
        this.selectedOptions = [...this.form.controls[this.fields.key].value];
        this.isCheckedAll = this.selectedOptions.length == 0;
        this.displayText = this.getDisplayText();
      } else {
        this.setDefaultCurrentUser();
      }
    }, 250);
    if (this.fields.metaData?.selectAll) {
      this.selectAll = true;
      this.isCheckedAll = true;
    }
    if (this.fields.metaData?.rightAlign) {
      this.rightAlign = this.fields.metaData.rightAlign;
    }
    if (this.fields.metaData?.customPrimaryKey) {
      this.pkKey = this.fields.metaData.customPrimaryKey;
    }
    this.setDynamicFilters();
  }

  setDefaultCurrentUser() {
    if (this.fields.metaData?.setDefaultCurrentUser) {
      this.api.getSalesPersonId(this.userService?.userProfileDetails?.id).subscribe(salesPerson => {
        if (salesPerson.results?.length) {
          this.selectedOptions = [...salesPerson.results];
          this.applyChanges();
        }
        this.cdr.detectChanges();
      });
    }
  }

  getData() {
    if (!this.fields?.metaData?.isCustomApi) {
      this.params['length'] = 10;
      this.params['start'] = this.start;
    }
    this.params['search'] = this.searchText;
    let url = this.fields.url.concat(this.api.toQueryParams(this.params)) + '&';
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    this.dataSubscription = this.api.getBaseURL(url).subscribe(result => {
      if (this.fields.metaData?.customIdField) {
        result.results = result.results.map((row: any) => { return { id: row[this.fields.metaData.customIdField], name: row['name'] } } );
      }
      this.options = [...this.options, ...result.results];
      this.start = result.next ? (this.start + 10) : -1;
      this.loader = false;
      this.cdr.detectChanges();
    });
  }

  onDropDownClick(event: any) {
    if (!this.options.length) {
      this.getData();
    }
    this.isExpanded = !this.isExpanded;
    const top = (event.clientY + 10) + 'px';
    const left = (event.clientX - (this.rightAlign ? 0 : 300)) + 'px';
    const insetString =`inset: ${top} auto auto ${left}`;

    setTimeout(() => {
      this.dropdownList.nativeElement.style = insetString;
    }, 50);
  }

  search(text: string) {
    this.subject.next(text);
  }

  isChecked(key) {
    if (this.selectedOptions.findIndex((x: any) => x[this.pkKey] === key) !== -1) {
      return true;
    }
    return false;
  }

  setValue(opt: any, event: any) {
    let data = [...this.selectedOptions];
    if (event.target.checked) {
      data.push(opt);
    } else {
      let index = data.findIndex(x => x[this.pkKey] === opt[this.pkKey]);
      if (index > -1) {
        data.splice(index, 1);
      }
    }
    this.selectedOptions = [...data];
    this.isCheckedAll = this.selectedOptions.length == 0;
    this.cdr.detectChanges();
  }

  setAll() {
    this.selectedOptions = [];
    this.isCheckedAll = true;
    this.cdr.detectChanges();
  }

  preventDeselect(event: any) {
    if (this.isCheckedAll) {
      event.preventDefault();
    }
  }

  onScroll(event: any) {
    let element = event.target;
    let atBottom = Math.round(element.scrollHeight - element.scrollTop) === element.clientHeight;

    if (atBottom && this.start > -1) {
      this.getData();
    }
  }

  applyChanges() {
    if (this.selectAll && this.allOptions.length == this.selectedOptions.length && !this.fields.metaData?.setAll) {
      this.form.controls[this.fields.key].setValue([]);
    } else { 
      console.log(this.selectedOptions)     
      this.form.controls[this.fields.key].setValue(this.selectedOptions);
    }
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

  setParamsForDynamicFilters(el, changedValues) {
    const values = Array.isArray(changedValues) ? changedValues.map(changedValue => changedValue[el.valueKey]).join() : changedValues;
    Object.assign(this.params, { [el.mapKey]: values });
    this.options = [];
    this.start = 0;    
    this.getData();
    this.checkIfExists();
    this.applyChanges();
  }

  checkIfExists(){
    let url = this.fields.url.concat(this.api.toQueryParams(this.params)) + '&noPagination=true';   
    this.api.getBaseURL(url).subscribe(result => {
      let opt = [];
      this.selectedOptions.forEach((val)=>{
        result.forEach((res)=>{
          if(val.name===res.name){
            opt.push({'name': val.name});
          }
        });        
      });
      if(opt) {
        this.selectedOptions = opt;
      } else {
        this.setAll();
      }
      this.applyChanges();
      this.cdr.detectChanges();
    });
  }

  setDynamicFilters() {
    let dynamicFiltersMeta = this.fields?.metaData?.['setDynamicFilters'];
    if (dynamicFiltersMeta && Array.isArray(dynamicFiltersMeta)) {
      dynamicFiltersMeta.forEach(el => {
        if (el?.mapKey && el?.valueKey && this.form?.controls?.[el['valueListenerKey']]) {
          if(this.form.controls[el['valueListenerKey']]?.value) {
            this.setParamsForDynamicFilters(el, this.form.controls[el['valueListenerKey']].value);
          }
          this.form.controls[el['valueListenerKey']].valueChanges.subscribe(changedValueArr => {
            this.setParamsForDynamicFilters(el, changedValueArr);
          });
        }
      });
    }
  }
}
