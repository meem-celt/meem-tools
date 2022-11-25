import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';

@Component({
  selector: 'breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.scss']
})
export class BreadcrumbComponent implements OnInit {
  breadcrumbs = [];

  constructor(private breadcrumbService: BreadcrumbService, private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.breadcrumbService.getBreadcrumb().subscribe(result => {
      this.breadcrumbs = result;
      this.cdr.detectChanges();
    });
    // Breadcrumb array is empty, page refreshed.
    if (this.breadcrumbs && this.breadcrumbs.length === 0) {
      this.breadcrumbService.resetBreadcrumbs();
    }
  }
}
