import { Component, ViewChild, ElementRef, Output, Input, EventEmitter, OnChanges, SimpleChanges, HostListener, ChangeDetectorRef, OnInit } from '@angular/core';
import { ApiService } from '../../../_services/api.service';
import { UntypedFormGroup } from '@angular/forms';
import { FieldControlService } from '../../custom-forms/_service/field-control.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { InputFieldConfig } from '../../../_config/input-field.config';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

@Component({
  selector: 'app-filter',
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss']
})
export class FilterComponent implements OnChanges, OnInit {
  @Output() public reloadDatatable = new EventEmitter<number>();
  @Input() filters;
  @Input() tableId;
  @Input() uiElement;
  @Input() isMetrics;
  @ViewChild('dataTableFilterDropDownDiv') dataTableFilterDropDownDiv: ElementRef;
  @ViewChild('subMenuFilter') subMenuFilter: ElementRef;
  @ViewChild('iconTarget') iconTarget;
  overallFilters = {};
  filterList = {};
  show = false;

  filterInput = false;
  subMenuFilterInput = {};
  appliedDataTableSubFilter = {};
  filterApplied = false;
  key_mapping = [];
  appliedDataTableSubFilterKeySet = new Set()
  datatable_filters = [];
  form: UntypedFormGroup;
  isCloseable: boolean;

  constructor(private service: ApiService,
    private fieldCS: FieldControlService,
    private dataShare: DataShareService,
    private mixpanelService: MixpanelService,
    private cdr: ChangeDetectorRef) {

    this.dataShare.getToggleIsDirectiveClose().subscribe((result) => {
      this.isCloseable = result;
    })
  }
  
  ngOnChanges(changes: SimpleChanges) {
    this.form = this.fieldCS.toFormGroup([]);
    if (changes.tableId && changes.tableId.currentValue !== undefined) {
      this.uiElement = '';
      this.tableId = changes.tableId.currentValue;
      this.populate_datatable_filters();
      this.resetFilterOnChangeOfDT();
    }
    if (changes.uiElement && changes.uiElement.currentValue !== undefined) {
      this.tableId = '';
      this.uiElement = changes.uiElement.currentValue;
      this.filterInput = false;
      this.populate_datatable_filters();
    }
  }

  ngOnInit(): void {
    if (this.tableId && this.tableId !== undefined) {
      this.uiElement = '';
      this.populate_datatable_filters();
      this.resetFilterOnChangeOfDT();
    }
    if (this.uiElement && this.uiElement !== undefined) {
      this.tableId = '';
      this.filterInput = false;
      this.populate_datatable_filters();
    }
  }

  initialize_field() {
    this.isFilterApplied();
    this.checkForValidFilters();
    for (let i = 0; i < this.datatable_filters.length; i++) {
      this.key_mapping[i] = this.fieldCS.toFormFieldObjectsSingle(this.datatable_filters[i].field_config);
      this.form = this.fieldCS.toExistingGroupSingle(this.form, this.key_mapping[i]);
    }
    this.cdr.detectChanges();
  }

  datatable_filters_show_hide(event, datatable_filter, i) {
    var open_or_close = !this.subMenuFilterInput[i];
    this.dataShare.toggleDropDownStateForFilter(true);
    this.closeAll();
    this.subMenuFilterInput[i] = open_or_close;
    event.stopPropagation();
  }

  populate_datatable_filters() {
    if (this.uiElement) {
      this.service.getDatatableFilters({ 'uiElement__name': this.uiElement }).subscribe((result) => {
        this.datatable_filters = result['results'];
        this.initialize_field();
      });
    } else {
      this.service.getDatatableFilters({ 'dataTables': this.tableId }).subscribe((result) => {
        this.datatable_filters = result['results'];
        this.initialize_field();
        this.reloadDatatable.emit(0)
      });
    }
  }

  filterShowHide(event) {
    this.isFilterApplied();
    this.filterInput = !this.filterInput;
    this.closeAll();
  }

  getKey(datatable_filter, i) {
    let key = datatable_filter['field_config']['key'];
    if (this.key_mapping && this.key_mapping[i] && this.key_mapping[i]["queryOperator"] && !this.isMetrics) {
      key = key + this.key_mapping[i]["queryOperator"];
    }
    return key;
  }
  removeKeyFromAppliedFilterSet(key) {
    this.appliedDataTableSubFilterKeySet.delete(key);
    delete this.filters[key];
  }

  checkkeyAlreadyInAppliedFilterSet(datatable_filter) {
    if (datatable_filter['field_config']['metaData'] && datatable_filter['field_config']['metaData'].range_param &&
      datatable_filter['field_config']['metaData'].date_param) {
      this.removeKeyFromAppliedFilterSet(datatable_filter['field_config']['metaData'].range_param);
      this.removeKeyFromAppliedFilterSet(datatable_filter['field_config']['metaData'].date_param);
    }
  }

  applyDataTableFilter($event, datatable_filter, i) {
    console.log(this.form.controls);
    let key = this.getKey(datatable_filter, i);
    let value = this.form.value[datatable_filter['field_config']['key']];

    if (typeof value === "object" && (datatable_filter['field_config']['controlType'] === InputFieldConfig.singleDatePicker ||
                    datatable_filter['field_config']['controlType'] === InputFieldConfig.comboDatepicker)) {
      if (value.getHours() !== new Date().getHours() && value.getHours() === 0 && value.getMinutes() === 0) {
        value = new Date(new Date(value).setHours(new Date().getHours(), new Date().getMinutes(), 0, 0));
      }
      value = value.toISOString().split('T')[0];
    }
    if (value && datatable_filter['field_config'].metaData && datatable_filter['field_config'].metaData.date_time_filter
      && value.indexOf(',') > -1) {
      value = value.split(',').map(el => { if (!el.includes('T00:00:00')) { el = el.concat("T00:00:00") }; return el }).join(',');
    }
    if (typeof (value) !== 'object') {
      this.checkkeyAlreadyInAppliedFilterSet(datatable_filter);
    }
    if (datatable_filter['field_config']['metaData'] && datatable_filter['field_config']['metaData'].range_param &&
      datatable_filter['field_config']['metaData'].date_param && value) {
      if (value.indexOf(',') > -1) {
        key = datatable_filter['field_config']['metaData'].range_param;
      } else {
        key = datatable_filter['field_config']['metaData'].date_param;
      }
    }
    if (Array.isArray(value) && datatable_filter['field_config']['metaData']['useName'] === true) {
      this.filters[key] = value.map(el => el["name"]);
      this.overallFilters[key] = value.map(el => el["name"]);
      this.filterList[datatable_filter.name] = value.map(el => el.name);
    } else if (Array.isArray(value)) {
      if(datatable_filter['field_config']['controlType'] === InputFieldConfig.valueRange) {
        this.filters[key] = value.map(el => el);
        this.overallFilters[key] = value.map(el => el);        
      } else {
        this.filters[key] = value.map(el => el?.["id"] ?? el["name"]);
        this.overallFilters[key] = value.map(el => el?.["id"] ?? el["name"]);
      }
      this.filterList[datatable_filter.name] = value.map(el => el.name);
    } else {
      this.filters[key] = value;
      this.overallFilters[key] = value;
      this.filterList[datatable_filter.name] = value;
    }

    this.appliedDataTableSubFilter[i] = true;
    this.appliedDataTableSubFilterKeySet.add(key);

    if (this.filters && Object.keys(this.filters).length > 0) {
      this.filterApplied = true;
    }
    this.mixpanelService.setDataTableFilter(this.filterList);
    this.reloadDatatable.emit(0);

    // Close All Filters
    this.closeAll();
    this.filterShowHide(true);
  }

  clear_datatable_sub_filter(event, datatable_filter, i) {
    let key = this.getKey(datatable_filter, i);
    if (datatable_filter['field_config']['metaData'] && (datatable_filter['field_config']['metaData'].range_param
      && datatable_filter['field_config']['metaData'].date_param)) {
      this.removeKeyFromAppliedFilterSet(datatable_filter['field_config']['metaData'].range_param);
      this.removeKeyFromAppliedFilterSet(datatable_filter['field_config']['metaData'].date_param);
    }
    this.appliedDataTableSubFilter[i] = false;
    this.appliedDataTableSubFilterKeySet.delete(key);
    delete this.filters[key];
    delete this.overallFilters[key];
    delete this.filterList[datatable_filter.name];
    if (this.filters && Object.keys(this.filters).length === 0) {
      this.filterApplied = false;
    }
    this.form.controls[datatable_filter['field_config']['key']].reset();
    this.mixpanelService.setDataTableFilter(this.filterList);
    this.reloadDatatable.emit(0);
    event.stopPropagation();
  }

  clearAllDatatableFilters() {
    for (let element_id in this.appliedDataTableSubFilter) {
      this.appliedDataTableSubFilter[element_id] = false;
    }

    for (var it = this.appliedDataTableSubFilterKeySet.values(), key = null; key = it.next().value;) {
      this.appliedDataTableSubFilterKeySet.delete(key);
      delete this.filters[key];
      delete this.overallFilters[key];
      this.filterList = {};
    }
    this.form.reset();
    this.filterApplied = false;
    this.mixpanelService.setDataTableFilter(this.filterList);
    this.reloadDatatable.emit(0);
  }

  datatable_sub_filter_popup_click($event, field) {
    if ($event.target.getAttribute('id') !== field.key) {
      this.dataShare.toggleDropDownStateForFilter(true);
    }
    $event.stopPropagation();
  }

  @HostListener('document:mousedown', ['$event'])
  onClick(event): void {
    if (this.iconTarget && !this.iconTarget.nativeElement.contains(event.target) && this.isCloseable
      && this.dataTableFilterDropDownDiv && !this.dataTableFilterDropDownDiv.nativeElement.contains(event.target)) {
      this.closeAll();
      this.filterInput = false;
    }
  }

  resetFilterOnChangeOfDT() {
    // Get list of applied filters
    let appliedFilterKeys = Object.keys(this.filters).map(item => item.split('__')[0]);

    // Loop through all the form controls, and reset only the ones which have not been applied.
    for (let key of Object.keys(this.form.controls)) {
      if (appliedFilterKeys.some(el => key.includes(el)) === false) {
        this.form.controls[key].reset();
      }
    }

    this.filterInput = false;
  }

  closeAll() {
    this.dataShare.toggleCloseDatePicker(true);
    for (let element_id in this.subMenuFilterInput) {
      this.subMenuFilterInput[element_id] = false;
    }
  }

  isFilterApplied() {
    this.filterApplied = false;
    this.datatable_filters.forEach((filter, i) => {
      let key = this.getKey(filter, i);
      let rangeParams;
      let dateParams;
      if (filter['field_config']['metaData'] && (filter['field_config']['metaData'].range_param || filter['field_config']['metaData'].date_param)) {
        rangeParams = filter['field_config']['metaData'].range_param;
        dateParams = filter['field_config']['metaData'].date_param;
      }
      if (this.appliedDataTableSubFilterKeySet && (this.appliedDataTableSubFilterKeySet.has(key)
        || this.appliedDataTableSubFilterKeySet.has(rangeParams) || this.appliedDataTableSubFilterKeySet.has(dateParams))) {
        this.filterApplied = true;
      }
    });
  }

  checkForValidFilters() {
    Object.keys(this.overallFilters).forEach(filter => {
      let filterKey = filter.split('__')[0];
      let index = this.datatable_filters.findIndex(el => el.field_config.key === filterKey);
      if (index === -1) {
        delete this.filters[filter];
      } else {
        this.filters[filter] = this.overallFilters[filter];
      }
    });
  }

  typeof(value) {
    return typeof value;
  }
}