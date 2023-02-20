import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-super-widget',
  templateUrl: './super-widget.component.html',
  styleUrls: ['./super-widget.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'd-flex container-fluid flex-column p-0'
  }
})
export class SuperWidgetComponent {
  loaded = true;
  pageName = "superWidget";
  globalFilterSubscription: Subscription;
  globalFilter: any = {};
  globalFilterChanged = 0;
  viewByForm: FormGroup;

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService) {
    this.dataShare.setStickyHeaderTitle({ 'page': 'superWidget', 'title': "Super Widget" });
    this.breadcrumbService.addBreadcrumb({type: 'superWidget', label: "Super Widget", url: this.router.url });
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

  viewBy(event: FormGroup) {
    this.viewByForm = event;
    this.viewByForm.valueChanges.subscribe(changes => {
      this.dataShare.setviewBy(changes.view_by?.label)
    });
  }

}
