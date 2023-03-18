import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UserService } from 'src/app/_services/user.service';

@Component({
  selector: 'app-supply-center',
  templateUrl: './supply-center.component.html',
  styleUrls: ['./supply-center.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'd-flex container-fluid flex-column p-0'
  }
})
export class SupplyCenterComponent {
  loaded = true;
  pageName = "supplyCenter";
  globalFilterSubscription: Subscription;
  globalFilter: any = {};
  globalFilterChanged = 0;
  viewByForm: FormGroup;

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private userService: UserService) {
    this.dataShare.setPermission(this.userService.userProfileDetails?.is_superuser ? 'admin' : 'edit');
    this.dataShare.setStickyHeaderTitle({ 'page': 'Supply Center', 'title': "Supply Center" });
    this.breadcrumbService.addBreadcrumb({type: 'Supply Center', label: "Supply Center", url: this.router.url });
  }

  ngOnInit() {
    this.globalFilterSubscription = this.dataShare.getGlobalFilter().subscribe(filters => {
      if (this.globalFilter && Object.keys(this.globalFilter).length > 0 && this.globalFilter.hasOwnProperty('MonthRange')) {
        const params = Object.assign({}, filters, {'MonthRange': this.globalFilter['MonthRange']});
          this.globalFilter = params;
          this.globalFilterChanged++;
          this.cdr.detectChanges();
      }
    });
  }
}
