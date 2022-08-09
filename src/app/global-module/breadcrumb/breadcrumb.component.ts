import { Component } from '@angular/core';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';

@Component({
  selector: 'breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.scss']
})
export class BreadcrumbComponent {
  breadcrumbs = [];
  constructor(
    private breadcrumbService: BreadcrumbService,
  ) {
  }

  public ngOnInit(): void {
    this.breadcrumbService.getBreadcrumb().subscribe(result => {
      this.breadcrumbs = result;
    })
    // Breadcrumb array is empty, page refreshed.
    if (this.breadcrumbs && this.breadcrumbs.length === 0) {
      this.breadcrumbService.resetBreadcrumbs();
    }
  }
}