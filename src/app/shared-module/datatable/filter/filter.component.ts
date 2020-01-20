import { Component, OnInit, ViewChild, ElementRef, HostListener, Output, Input, EventEmitter } from '@angular/core';
import { ApiService } from '../../../_services/api.service';

@Component({
  selector: 'app-filter',
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss']
})
export class FilterComponent implements OnInit {
  @Output() public reloadDatatable = new EventEmitter<number>();
  @Input() filters;
  @ViewChild('dataTableFilterDropDownDiv', {static: false}) dataTableFilterDropDownDiv: ElementRef;
  show = false;

  filterInput = true;
  subMenuFilterInput = {};
  appliedDataTableSubFilter = {};
  datatable_filters: any;

  constructor(private service: ApiService) {
    this.populate_datatable_filters();
  }

  datatable_filters_show_hide(event, datatable_filter, i){
    console.log(datatable_filter.name);
    for (let element_id in this.subMenuFilterInput) {
      this.subMenuFilterInput[element_id] = false;
    }
    this.subMenuFilterInput[i] = !this.subMenuFilterInput[i];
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
    // this.filterInput = false;
    this.filters['name'] = "voot";
    console.log("--_>", datatable_filter);
    this.appliedDataTableSubFilter[i] = true;
    this.reloadDatatable.emit(0);
  }

  clear_datatable_sub_filter($event, datatable_filter, i) {
    this.appliedDataTableSubFilter[i] = false;
  }

  clearAllDatatableFilters($event) {
    for (let element_id in this.appliedDataTableSubFilter) {
      this.appliedDataTableSubFilter[element_id] = false;
    }
    if ('search' in this.filters) {
      var searchFilter = this.filters['search']
      this.filters = {'search': searchFilter}
    }
    else{
      this.filters = {}
    }
  }

  ngOnInit() {
  }

}
