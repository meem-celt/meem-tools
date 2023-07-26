import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UserService } from 'src/app/_services/user.service';

@Component({
  selector: 'app-supply-center',
  templateUrl: './supply-center.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'd-flex container-fluid flex-column p-0'
  }
})
export class SupplyCenterComponent implements OnInit, OnDestroy {
  pageName = "supplyCenter";
  globalFilterSubscription: Subscription;
  globalFilter: any;

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private userService: UserService,
    private cdr: ChangeDetectorRef) { }

  ngOnInit(): void {
    this.dataShare.setPermission(this.userService.userProfileDetails?.is_superuser ? 'admin' : 'edit');
    this.dataShare.setStickyHeaderTitle({ 'page': 'Supply Center', 'title': "Supply Center" });
    this.breadcrumbService.addBreadcrumb({type: 'Supply Center', label: "Supply Center", url: this.router.url });
    this.globalFilterSubscription = this.dataShare.getGlobalFilter().subscribe(filters => {
      if (filters && Object.keys(filters).length && filters?.['view_by']) {
        Object.keys(filters).forEach(key => {
          if (filters[key] === undefined || filters[key] === null) {
            delete filters[key];
          }
        });
        this.globalFilter = Object.assign({}, filters);
        this.cdr.detectChanges();
      }
    });
  }

  ngOnDestroy(): void {
    if (this.globalFilterSubscription) {
      this.globalFilterSubscription.unsubscribe();
    }
  }
}
