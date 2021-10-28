import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
  selector: 'app-packages',
  templateUrl: './packages.component.html',
  styleUrls: ['./packages.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class PackagesComponent implements OnInit {
  title = 'Packages';
  page = DatatableConfig.PACKAGES;

  constructor(private dataShare: DataShareService) {
  }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'packages', 'title': this.title });
  }
}
