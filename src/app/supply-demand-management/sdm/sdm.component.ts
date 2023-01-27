import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { endOfMonth, format, startOfMonth } from 'date-fns/esm';
import { BsModalService } from 'ngx-bootstrap/modal';
import { lastValueFrom, Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DayDetailComponent } from '../day-detail/day-detail.component';

@Component({
  selector: 'app-sdm',
  templateUrl: './sdm.component.html',
  styleUrls: ['./sdm.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'd-flex container-fluid flex-column px-0'
  }
})
export class SdmComponent {
  data = [];
  loaded = false;

  globalFilterSubscription: Subscription;
  globalFilter: any = {};
  globalFilterChanged = 0;

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private modalService: BsModalService,
    private api: ApiService) {
    this.dataShare.setStickyHeaderTitle({ 'page': 'sdm', 'title': "Supply Demand Management" });
    this.breadcrumbService.addBreadcrumb({type: 'sdm', label: "sdm", url: this.router.url });
    this.getdata();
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
    console.log(event)
    switch(event.type) {
      case "mediaPlan":
        this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'activeURL': this.router.url, 'paneType': 'FormPane', 'data':{'key': 'createMediaPlan'} });
        break;
      case "monthLoad":
        this.globalFilter['MonthRange'] = format(startOfMonth(new Date(event['currentMonth'])), 'yyyy-MM-dd') + ',' + format(endOfMonth(new Date(event['currentMonth'])), 'yyyy-MM-dd');
        this.globalFilterChanged++;
        this.cdr.detectChanges();
        break;
      case "dayClick":
        console.log(event)
        this.modalService.show(DayDetailComponent, {
          id: 32, class: 'modal-lg modal-dialog-centered rounded',
          ignoreBackdropClick: false, keyboard: false, initialState: { externalData: event }
        });
        break;
    }
  }

}
