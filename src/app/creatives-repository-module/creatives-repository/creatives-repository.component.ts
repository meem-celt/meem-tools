import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
@Component({
  selector: 'app-creatives-repository',
  templateUrl: './creatives-repository.component.html',
  styleUrls: ['./creatives-repository.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class CreativesRepositoryComponent implements OnInit {

  page = DatatableConfig.CREATIVES_REPOSITORY;
  title = 'Creatives Repository';

  constructor(
    private service: ApiService,
    private dataShare: DataShareService,
    private router: Router,
    private breadcrumbService: BreadcrumbService
  ) {}

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'Creatives Repository', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({ type: 'Creatives Repository', label: this.title, url: this.router.url });
  }
}