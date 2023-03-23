import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { lastValueFrom, Subscription } from 'rxjs';
import { endOfMonth, format, startOfMonth } from 'date-fns/esm';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DayDetailComponent } from './day-detail/day-detail.component';

@Component({
  selector: 'app-supply-demand-management',
  templateUrl: './supply-demand-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'd-flex container-fluid flex-column px-0'
  }
})
export class SupplyDemandManagementComponent {
  data = [];
  loaded = false;
  globalFilterSubscription: Subscription;
  globalFilter: any = {};

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private modalService: BsModalService,
    private api: ApiService) { }

  ngOnInit() {
    this.dataShare.setStickyHeaderTitle({ 'page': 'Supply Demand Management', 'title': 'Supply Demand Management' });
    this.breadcrumbService.addBreadcrumb({ type: 'Supply Demand Management', label: 'Supply Demand Management', url: this.router.url });
    this.getdata();
    this.globalFilterSubscription = this.dataShare.getGlobalFilter().subscribe(filters => {
      if (this.globalFilter && Object.keys(this.globalFilter).length > 0 && this.globalFilter.hasOwnProperty('MonthRange')) {
        const params = Object.assign({}, filters, {'MonthRange': this.globalFilter['MonthRange']});
          this.globalFilter = params;
          this.cdr.detectChanges();
      }
    });
  }

  getdata() {
    return lastValueFrom(this.api.getBase('./assets/json/sdms_data.json')).then((result: any) => {
      this.data = result;
      this.loaded = true;
      this.cdr.detectChanges();
    }).catch((error: any) => {
      return;
    })
    
  }

  action(event) {
    switch(event.type) {
      case "mediaPlan":
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'activeURL': this.router.url, 'paneType': 'FormPane', 'data':{'key': 'createMediaPlan'} });
        break;
      case "monthLoad":
        this.globalFilter['MonthRange'] = format(startOfMonth(new Date(event['currentMonth'])), 'yyyy-MM-dd') + ',' + format(endOfMonth(new Date(event['currentMonth'])), 'yyyy-MM-dd');
        this.cdr.detectChanges();
        break;
      case "dayClick":
        this.modalService.show(DayDetailComponent, {
          id: 32, class: 'modal-lg modal-dialog-centered rounded',
          ignoreBackdropClick: false, keyboard: false, initialState: { externalData: event }
        });
        break;
    }
  }

}
