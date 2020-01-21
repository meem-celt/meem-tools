import { Component, OnInit, ViewChild, ViewChildren, ElementRef, HostListener, Output, Input, EventEmitter } from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { FormGroup } from '@angular/forms';
import { FieldControlService } from '../../custom-forms/_service/field-control.service';
import { TypeheadDropdownField } from '../../custom-forms/typehead-dropdown/typehead-dropdown-field';

@Component({
  selector: 'app-filter',
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss']
})
export class FilterComponent implements OnInit {
  @Output() public reloadDatatable = new EventEmitter<number>();
  @Input() filters;
  @ViewChild('dataTableFilterDropDownDiv', {static: false}) dataTableFilterDropDownDiv: ElementRef;
  // @ViewChildren('linkRef') linkRefs;
  show = false;

  filterInput = true;
  subMenuFilterInput = {};
  appliedDataTableSubFilter = {};
  datatable_filters: any;
  form: FormGroup;
  field = new TypeheadDropdownField({
      key: 'muilt',
      label: 'hi',
      url: 'core/advertiser/?fields=id,name&'
    });

  constructor(private service: ApiService, private fieldCS: FieldControlService) {
    this.populate_datatable_filters();
  }

  datatable_filters_show_hide(event, datatable_filter, i){
    var open_or_close = !this.subMenuFilterInput[i];
    for (let element_id in this.subMenuFilterInput) {
      this.subMenuFilterInput[element_id] = false;
    }
    this.subMenuFilterInput[i] = open_or_close;
    event.stopPropagation();
  }

  @HostListener('document:mousedown', ['$event'])
  onGlobalClick(event): void {
    if (!this.dataTableFilterDropDownDiv.nativeElement.contains(event.target)) {
      for (let element_id in this.subMenuFilterInput) {
        this.subMenuFilterInput[element_id] = false;
      }
      this.filterInput = false;
    }
  }

  populate_datatable_filters(){
    this.service.getDatatableFilters(1).subscribe((result) => {
      this.datatable_filters = result['results'];
    });
  }

  filterShowHide(event) {
    this.filterInput = !this.filterInput;
  }


  applyDataTableFilter($event, datatable_filter, i) {
    var value = 1;//this.linkRefs._results[i].nativeElement.value
    // this.filterInput = false;
    if (value){
      this.filters[datatable_filter['field_config']['key']] = value;
    }
    console.log(this.filters)
    this.appliedDataTableSubFilter[i] = true;
    this.reloadDatatable.emit(0);
  }

  clear_datatable_sub_filter($event, datatable_filter, i) {
    this.appliedDataTableSubFilter[i] = false;
    delete this.filters[datatable_filter['field_config']['key']];
    // this.linkRefs._results[i].nativeElement.value = null
    event.stopPropagation();
    console.log(this.filters)
  }

  clearAllDatatableFilters($event) {
    for (let element_id in this.appliedDataTableSubFilter) {
      this.appliedDataTableSubFilter[element_id] = false;
      // this.linkRefs._results[element_id].nativeElement.value = null
    }
    if ('search' in this.filters) {
      var searchFilter = this.filters['search']
      this.filters = {'search': searchFilter}
    }
    else{
      this.filters = {}
    }
    this.reloadDatatable.emit(0)
  }

  datatable_sub_filter_popup_click($event) {
    event.stopPropagation();
  }

  ngOnInit() {
    this.form = this.fieldCS.toFormGroupSingle(this.field);
    console.log(this.form);
  }

}
