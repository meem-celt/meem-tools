import { HttpErrorResponse } from '@angular/common/http';
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, HostListener, Input, ViewChild } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-basic-dropdown',
  templateUrl: './basic-dropdown.component.html',
  styleUrls: ['./basic-dropdown.component.scss']
})
export class BasicDropdownComponent implements AfterViewInit {

  @Input() fields: any;
  @Input() form: UntypedFormGroup;
  @ViewChild('dropDown') dropDown: ElementRef;
  show = false;
  options: any = [];
  valueDropDown: {};
  next = 0;
  initial_state = true;

  constructor(private service: ApiService,
    private cdr: ChangeDetectorRef) {
  }

  ngAfterViewInit() {
    this.getData();
    if ( this.form.controls[this.fields.key].value 
          && this.form.controls[this.fields.key].value.hasOwnProperty("id") 
          && this.form.controls[this.fields.key].value.hasOwnProperty("name")) {
      this.valueDropDown = this.form.controls[this.fields.key].value;
      this.initial_state = false;
    } else {
      if (!this.dropDown) {
        this.valueDropDown = { 'name': this.form.controls[this.fields.key].value };
        this.initial_state = false;
      }
    }
    if (!this.fields.url && this.fields.options) {
      this.options = this.fields.options;
    }
    if (this.fields.metaData && this.fields.metaData['filterByKey'] && this.fields.metaData['filterField']) {
      this.form.controls[this.fields.metaData['filterByKey']].valueChanges.subscribe((value) => {
        this.next = 0;
        let param = {};
        param[this.fields.metaData['filterField']] = value.id; 
        this.getData(param);
      });
    }
    this.cdr.detectChanges();
  }

  @HostListener('document:mousedown', ['$event'])
  onGlobalClick(event): void {
    if (this.dropDown && !this.dropDown.nativeElement.contains(event.target)) {
      this.show = false;
    }
  }

  getValue() {
    if (this.valueDropDown && this.valueDropDown['name']) {
      return this.valueDropDown['name'];
    } else {
      return this.fields.placeHolder;
    }
  }

  getData(params = {}) {
    if (this.next == null) {
      return;
    }
    params['start'] = this.next;
    this.service.getBaseURL(this.fields.url + this.service.toQueryParams(params)).subscribe({ next: result => {
      if (result['previous'] == null) {
        this.options = result['results'];
      } else {
        this.options = this.options.concat(result['results']);
      }
      if (result['next'] !== null) {
        this.next += 10;
      } else {
        this.next = null;
      }
      this.cdr.detectChanges();
    }, error: (error: HttpErrorResponse) => {
      if (error.status === 400) {
        this.options = [];
        this.next = null;
        this.cdr.detectChanges();
      }
    }});
  }

  setValue(value) {
    this.initial_state = false;
    if (value !== this.valueDropDown){
      this.valueDropDown = value;
      this.form.controls[this.fields.key].setValue(value);
      this.show = !this.show;
    }
  }
}
