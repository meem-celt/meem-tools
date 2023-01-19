import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { lastValueFrom } from 'rxjs';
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
    class: 'd-flex container-fluid'
  }
})
export class SdmComponent {
  data = [];
  loaded = false;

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
      case "monthLoad":
        break;
      case "dayClick":
        console.log(event)
        this.modalService.show(DayDetailComponent, {
          id: 32, class: 'modal-lg modal-dialog-centered rounded',
          ignoreBackdropClick: false, keyboard: false, initialState: { externalData: event }
        });
        // this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'activeURL': this.router.url, 'paneType': 'FormPane', 'data':{'key': 'createLead'} });
        break;
    }
  }

}
