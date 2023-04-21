import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { UtilsService } from 'src/app/_services/utils.service';
import { DetailPageComponent } from 'src/app/shared-module/detail-page/detail-page.component';

@Component({
  selector: 'app-ticket-detail',
  templateUrl: './ticket-detail.component.html',
  styleUrls: ['./ticket-detail.component.scss'],
  animations: [titleLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class TicketDetailComponent extends DetailPageComponent implements OnInit, OnDestroy {
  ticketDetails: any;
  isFormValid = false;
  submit = 0;
  reset = 0;

  constructor(route: ActivatedRoute,
    router: Router,
    private service: ApiService,
    private dataShare: DataShareService,
    private breadcrumbService: BreadcrumbService,
    private utilService: UtilsService) { 
    super(route, router);
  }

  ngOnInit(): void {
    this.page = DatatableConfig.TICKET_DETAILS;
    super.ngOnInit();
  }

  getParams(type: string) {
    switch(type) {
      case 'campaign':
        return 'id,name,lead&depth=2';
      case 'lead':
        return 'id,name,advertiser,brand&depth=1';
      case 'agency':
      case 'lineItem':
      case 'advertiser':
        return 'id,name';
      case 'goal':
        return 'id,name';
    }
  }

  getBaseData(result: any) {
    this.reset++;
    this.ticketDetails = result;
    this.dataShare.setPermission(this.ticketDetails.current_user_permission);
    this.loaded = true;
    // BE issue - ask to redo to avoid this
    if (this.ticketDetails['content_type']['model'] === 'lineitem') {
      this.ticketDetails['content_type']['model'] = 'lineItem';
    } else if(this.ticketDetails['content_type']['model'] === 'campaignadtarget'){ 
      this.ticketDetails['content_type']['model'] = 'goal';
    }
    let params = this.getParams(this.ticketDetails['content_type']['model']);
    this.service.getBaseURL(`core/${this.ticketDetails['content_type']['model']}/${this.ticketDetails['object_id']}/?fields=${params}`).subscribe(entityResult => {
      if (entityResult['lead']) {
        this.data = entityResult['lead'];
      } else {
        this.data = entityResult;
      }
      this.ticketDetails['name'] = this.data['name'];
      setTimeout(() => {
        this.dataShare.setStickyHeaderTitle({
          'page': 'summary', 'icon': 'icon3-ticket', 'data': this.ticketDetails, 'id': this.id,
          'filterKey': 'id'
        });
        this.breadcrumbService.addBreadcrumb({ type: 'Ticket Detail', label: this.data.name, url: this.router.url });
      }, 300);
    });
  }

  submitForm(data: any) {
    this.dataShare.setLoaderState({ loading: true });
    this.service.patchBaseURL('core/ticket/', this.id, data).subscribe({ next: result => {
      this.isFormValid = false;
      this.utilService.setToast('Ticket Updated Successfully','success');
      this.dataShare.setLoaderState({ loading: false });
      this.dataShare.setPageReload(true);
    }, error: err => {
      this.isFormValid = true;
      this.utilService.setToast('Ticket could not be updated','failure');
      this.dataShare.setLoaderState({ loading: false });
    }});
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
