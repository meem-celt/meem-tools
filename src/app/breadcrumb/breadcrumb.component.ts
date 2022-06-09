import { Component } from '@angular/core';
import { BreadcrumbService } from '../_services/breadcrumb.service';

@Component({
  selector: 'breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.scss']
})
export class BreadcrumbComponent {
  breadcrumbs = [];
  loaded = false;
  constructor(
    private breadcrumbService: BreadcrumbService,
  ) {
  }

  public ngOnInit(): void {
    this.breadcrumbService.getBreadcrumb().subscribe(result => {
      this.loaded = false
      this.breadcrumbs = result;
      setTimeout(()=>{this.loaded=true},300);
    })
    // Breadcrumb array is empty, page refreshed.
    if (this.breadcrumbs && this.breadcrumbs.length === 0) {
      this.breadcrumbService.resetBreadcrumbs();
    }
  }
}