import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
@Component({
  selector: 'app-creatives-repository',
  templateUrl: './creatives-repository.component.html',
  host: {
    class: 'd-flex container-fluid'
  }
})
export class CreativesRepositoryComponent implements OnInit, OnDestroy {
  page = DatatableConfig.CREATIVES_REPOSITORY;
  title = 'Creatives Repository';
  pageReloadSubscription: Subscription;

  constructor(
    private dataShare: DataShareService,
    private router: Router,
    private breadcrumbService: BreadcrumbService
  ) {}

  ngOnInit(): void {
    this.pageReloadSubscription = this.dataShare.getPageReload().subscribe(result => {
      if (result) {
        this.dataShare.toggleReloadDatatable(true);
      }
    });
    this.dataShare.setStickyHeaderTitle({ 'page': 'Creatives Repository', 'title': this.title });
    this.dataShare.setPermission('admin');
    this.breadcrumbService.addBreadcrumb({ type: 'Creatives Repository', label: this.title, url: this.router.url });
  }

  ngOnDestroy(): void {
    this.pageReloadSubscription.unsubscribe();
  }
}