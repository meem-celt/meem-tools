import { Component, ViewChild, Output, EventEmitter, Input, AfterViewInit } from '@angular/core';
import { DatatableComponent, ColumnMode, SelectionType } from '@swimlane/ngx-datatable';

import { ApiService } from '../../_services/api.service';

import { AngularCsv } from 'angular-csv-ext/dist/Angular-csv';
import { Sorting } from './header-cell/header-cell.component';
import { ActivatedRoute } from '@angular/router';


@Component({
  selector: 'app-datatable',
  templateUrl: './datatable.component.html',
  styleUrls: ['./datatable.component.scss']
})
export class CommonDatatableComponent implements AfterViewInit {
  @Output() public expandTable = new EventEmitter<Boolean>();
  @Input() public dataTableId: number;
  @ViewChild(DatatableComponent, { static: false }) table: DatatableComponent;

  columns: Array <any> = new Array <any> ();
  rows: Array <any> = new Array <any> ();
  temp: Array <any> = new Array <any> ();

  selected = [];
  searchInput = false;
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

  //dynamic fields
  tableApiURL: string;
  isCheckable: boolean;
  isExpandable: boolean;


  constructor(private service: ApiService,
    private route: ActivatedRoute) {
    }
    
  ngAfterViewInit() {
    this.dataTableId = 1;
    this.tableConfig();
    this.toggleMinHeight();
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

  reorderColumn(event) {
    console.log(event);
    // let i = 0;
    // let newOrderedColumns = [];
    // for (let col of this.columns) {
    //     if (event.newValue == i) {
    //         newOrderedColumns.push(event.column);
    //         newOrderedColumns.push(col);
    //     } else if (event.prevValue == i) {

    //     } else {
    //         newOrderedColumns.push(col);
    //     }
    //     ++i;
    // }
    // this.columns = newOrderedColumns;
    // this.saveColumnOrder(); //save in Local Storige
  }

  fieldFilter(event) {
    const val = event.target.value.toLowerCase();
    this.filters = [];
    if (val !== '') {
      this.filters['search'] = val;
    }
    this.fetch(0);
  }


  tableConfig() {
    // let page_name = this.route.url['_value'][0].path;
    this.service.getDataTableConfig(this.dataTableId).subscribe((result) => {
      if (result && result['dataTable'] && 
              result['dataTable']['dataURL'] && 
              result['dataTable']['columns']) {

        this.tableApiURL = result['dataTable']['dataURL'];
        this.columns = result['dataTable']['columns'];  
        this.isCheckable = result['dataTable']['isCheckBox'];
        this.isExpandable = result['dataTable']['isExpandable'];
        this.columns.sort(function(first, second) {return first.orderingNumber - second.orderingNumber;});
        this.fetch(0);
      }
    });
  }

  fetch(offset) {
    this.loadingIndicator = true;
    this.offset = offset;
    if (offset === 0) {
      this.page = 1;
    }
    this.service.getDataTableRows(this.tableApiURL, offset, this.filters, this.limit).subscribe((result) => {
        this.count = result['recordsTotal'];
        this.rows = [...result['results']];
        this.loadingIndicator = false;
    });
    this.table.recalculate();
  }

  searchShowHide(event) {
    this.searchInput = !this.searchInput;
  }

  getCellClass({ row, column, value }): any {
    return {
      'is-female is-circle': value === 'female'
    };
  }

  getRowIndex(row): number {
    return this.table.bodyComponent.getRowIndex(row);
  }

  LoadInfo(offset) {
    this.page = offset.page;
    this.fetch((this.page - 1) * this.limit);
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
    this.toggleMinHeight();
  }
  
  toggleMinHeight() {
    document.documentElement.style.setProperty('--height', this.expand? '70vh' : '40vh');
  }
}
