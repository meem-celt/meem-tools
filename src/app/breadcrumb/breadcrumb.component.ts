import { Component } from '@angular/core';
import { BreadcrumbService } from '../_services/breadcrumb.service';

@Component({
  selector: 'breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.scss']
})
export class BreadcrumbComponent {
  headerTitle: any;
  breadcrumbs = [];

  constructor(
    private breadcrumbService: BreadcrumbService,
  ) {
    this.breadcrumbService.getBreadcrumb().subscribe(result => {
      this.breadcrumbs = result;
    })
  }

  public ngOnInit(): void {
    // Breadcrumb array is empty, page refreshed.
    if (this.breadcrumbs.length === 0) {
      let breadcrumb = localStorage.getItem('currentBreadcrumb');
      this.breadcrumbService.resetBreadcrumbs();
      if (breadcrumb) {
        this.breadcrumbs.push(JSON.parse(breadcrumb));
        this.breadcrumbService.addBreadcrumb(JSON.parse(breadcrumb));
      }
    }
  }
}