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

  initialize_field(field_config){
    let controller = this.fieldCS.toFormFieldObjectsSingle(field_config);
    this.form = this.fieldCS.toExistingGroupSingle(this.form, controller);
    return controller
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
    });
  }

  filterShowHide(event) {
    this.filterInput = !this.filterInput;
  }


  applyDataTableFilter($event, datatable_filter, i) {
    var key = datatable_filter['field_config']['key']
    var value = this.form.value[key];
    if (value){
      this.filters[key] = value;
    }
    this.appliedDataTableSubFilter[i] = true;
    this.appliedDataTableSubFilterKeySet.add(key)
    this.reloadDatatable.emit(0);
  }

  clear_datatable_sub_filter($event, datatable_filter, i) {
    var key = datatable_filter['field_config']['key'];
    this.appliedDataTableSubFilter[i] = false;
    this.appliedDataTableSubFilterKeySet.delete(key);
    delete this.filters[key];
    this.form.controls[key].reset()
    this.reloadDatatable.emit(0);
    // this.linkRefs._results[i].nativeElement.value = null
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
