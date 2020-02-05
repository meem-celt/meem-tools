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

  filterInput = false;
  subMenuFilterInput = {};
  appliedDataTableSubFilter = {};
  key_mapping = [];
  appliedDataTableSubFilterKeySet = new Set()
  datatable_filters: any;
  form: FormGroup;
  // field = new TypeheadDropdownField({
  //     key: 'advertiser',
  //     label: '',
  //     url: 'core/advertiser/?fields=id,name&'
  //   });

  constructor(private service: ApiService, private fieldCS: FieldControlService) {
    this.populate_datatable_filters();
  }

  initialize_field(){
    for (let i=0; i<this.datatable_filters.length; i++) {
      this.key_mapping[i] = this.fieldCS.toFormFieldObjectsSingle(this.datatable_filters[i].field_config);
      this.form = this.fieldCS.toExistingGroupSingle(this.form, this.key_mapping[i]);
    }
    // return this.key_mapping[i];
  }

  datatable_filters_show_hide(event, datatable_filter, i){
    var open_or_close = !this.subMenuFilterInput[i];
    for (let element_id in this.subMenuFilterInput) {
      this.subMenuFilterInput[element_id] = false;
    }
    this.subMenuFilterInput[i] = open_or_close;
    event.stopPropagation();
  }

  // @HostListener('document:mousedown', ['$event'])
  // onGlobalClick(event): void {
  //   if (!this.dataTableFilterDropDownDiv.nativeElement.contains(event.target)) {
  //     for (let element_id in this.subMenuFilterInput) {
  //       this.subMenuFilterInput[element_id] = false;
  //     }
  //     this.filterInput = false;
  //   }
  // }

  populate_datatable_filters(){
    this.service.getDatatableFilters(1).subscribe((result) => {
      this.datatable_filters = result['results'];
      this.initialize_field();
    });
  }

  filterShowHide(event) {
    this.filterInput = !this.filterInput;
  }

  getKey(datatable_filter, i){
    let key = datatable_filter['field_config']['key']
    if (this.key_mapping[i]["queryOperator"]){
      key = key + this.key_mapping[i]["queryOperator"]
    }
    return key;
  }


  applyDataTableFilter($event, datatable_filter, i) {
    let key = this.getKey(datatable_filter, i);
    var value = this.form.value[datatable_filter['field_config']['key']];
    if (value){
      this.filters[key] = value;
    }
    this.appliedDataTableSubFilter[i] = true;
    this.appliedDataTableSubFilterKeySet.add(key)

    this.reloadDatatable.emit(0);
  }

  clear_datatable_sub_filter($event, datatable_filter, i) {
    let key = this.getKey(datatable_filter, i);
    this.appliedDataTableSubFilter[i] = false;
    this.appliedDataTableSubFilterKeySet.delete(key);
    delete this.filters[key];
    this.form.controls[datatable_filter['field_config']['key']].reset()
    this.reloadDatatable.emit(0);
    event.stopPropagation();
  }

  clearAllDatatableFilters($event) {
    for (let element_id in this.appliedDataTableSubFilter) {
      this.appliedDataTableSubFilter[element_id] = false;
    }

    for (var it = this.appliedDataTableSubFilterKeySet.values(), key= null; key=it.next().value; ) {
      delete this.filters[key];
    }
    this.form.reset();
    this.reloadDatatable.emit(0)
  }

  datatable_sub_filter_popup_click($event) {
    event.stopPropagation();
  }

  ngOnInit() {
    this.form = this.fieldCS.toFormGroup([]);
  }

}
