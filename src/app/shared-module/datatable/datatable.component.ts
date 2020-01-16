import { Component, ViewChild, Output, EventEmitter } from '@angular/core';
import { DatatableComponent, ColumnMode, SelectionType } from '@swimlane/ngx-datatable';

import { ApiService } from '../../_services/api.service';

import { AngularCsv } from 'angular-csv-ext/dist/Angular-csv';
import { Sorting } from './header-cell/header-cell.component';


@Component({
  selector: 'app-datatable',
  templateUrl: './datatable.component.html',
  styleUrls: ['./datatable.component.scss']
})
export class CommonDatatableComponent {
  @Output() public expandTable = new EventEmitter<Boolean>();

  columns: Array <any> = new Array <any> ();
  rows: Array <any> = new Array <any> ();
  temp: Array <any> = new Array <any> ();

  selected = [];
  searchInput = false;
  filterInput = true;
  expand = false;
  ColumnMode = ColumnMode;
  SelectionType = SelectionType;
  limit = 10;
  count: number;
  offset: number;
  end: number;
  page: number = 1;

  next: boolean;
  previous: boolean;
  active = '';
  loadingIndicator: boolean;
  filters: {} = {};
  sortingFilter: Array<Sorting> = new Array<Sorting>();
  datatable_filters: any;

  @ViewChild(DatatableComponent, { static: false }) table: DatatableComponent;

  constructor(private service: ApiService) {
    this.tableConfig();
    this.filters['depth'] = 2;
    this.fetch(0);
    this.populate_datatable_filters();
  }

  onSelect( {selected} ) {
    this.selected.splice(0, this.selected.length);
    this.selected.push(...selected);
  }

  searchFilter(event) {
    const val = event.target.value.toLowerCase();
    this.filters = [];
    if (val !== '') {
      this.filters['search'] = val;
    }
    this.fetch(0);
  }

  fieldFilter(event) {
    const val = event.target.value.toLowerCase();
    this.filters = [];
    if (val !== '') {
      this.filters['search'] = val;
    }
    this.fetch(0);
  }

  datatable_filters_show_hide(event, datatable_filter){
    console.log(datatable_filter.name);
    event.stopPropagation();
  }

  populate_datatable_filters(){
    this.service.getDatatableFilters(1).subscribe((result) => {
      this.datatable_filters = result['results'];
    });
  }


  tableConfig() {
    this.service.getTableConfig().subscribe((result) => {
        this.columns = result['columnData'];
    });
  }

  fetch(offset) {
    this.loadingIndicator = true;
    this.offset = offset;
    this.service.getLead(offset, this.filters, this.limit).subscribe((result) => {
        this.count = result['recordsTotal'];
        this.rows = [...result['results']];
        this.loadingIndicator = false;
    });
  }

  searchShowHide(event) {
    this.searchInput = !this.searchInput;
  }


  filterShowHide(event) {
    this.filterInput = !this.filterInput;
  }

  getCellClass({ row, column, value }): any {
    return {
      'is-female is-circle': value === 'female'
    };
  }

  LoadInfo(offset) {
    this.selected = [];
    this.page = offset.page;
    this.fetch(offset.page * this.limit);
  }

  download() {
    new AngularCsv(this.rows, 'My Data');
  }

  loadTab(filter) {
    this.filters = [];
    this.rows = [];
    this.active = filter;
    if (filter !== '') {
      if(filter == "Created"){
        var date = new Date();
        var dateString = date.getFullYear() + "-"
                     + (date.getMonth() + 1) + "-"
                     + date.getDate();
        this.filters['created_date__date'] = dateString;
      }
      else{
        this.filters['object_state'] = filter;
      }
    }
    this.fetch(0);
  }

  sortCallback(event): void {
    const i = this.sortingFilter.findIndex(_item => _item.orderingKey === event.dataKey);
    if (i > -1) {
      if (this.sortingFilter[i].order == event.order) {
        this.sortingFilter.splice(i, 1);
      } else {
        this.sortingFilter[i] = event;
      }
    } else {
      this.sortingFilter.push(event);
    }
    this.updateSortingFilter();
  }

  updateSortingFilter() {
    let data: Array<String> = Array<String>(); // varaible initialized to form the query value for order params
    this.sortingFilter.forEach(function(key) {
      data.unshift(key.order + '' + key.orderingKey);
    });
    this.filters['ordering'] = data.join(',');
    this.fetch(0);
  }

  toggleTableView(event) {
    this.expand = !this.expand;
    this.limit = this.expand ? 20 : 10;
    this.fetch(0);
    this.expandTable.emit(this.expand);
  }
}
