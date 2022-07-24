import { Component, ChangeDetectorRef, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { titleLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { UtilsService } from 'src/app/_services/utils.service';
import { detailPageComponent } from 'src/app/shared-module/detailPage/detailPage.component';

@Component({
  selector: 'app-ticket-detail',
  templateUrl: './ticket-detail.component.html',
  styleUrls: ['./ticket-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [titleLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class TicketDetailComponent extends detailPageComponent implements OnInit, OnDestroy {
  isFormValid = false;
  submit = 0;
  reset = 0;

  constructor(route: ActivatedRoute,
    router: Router,
    private service: ApiService,
    private dataShare: DataShareService,
    private cdr: ChangeDetectorRef,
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
        return 'id,name'
    }
  }

  getBaseData(result: any) {
    this.reset++;
    let ticketDetails = result;
    this.loaded = true;
    // BE issue - ask to redo to avoid this
    if (ticketDetails['content_type']['model'] === 'lineitem') {
      ticketDetails['content_type']['model'] = 'lineItem';
    }
    let params = this.getParams(ticketDetails['content_type']['model']);
    this.service.getBaseURL(`core/${ticketDetails['content_type']['model']}/${ticketDetails['object_id']}/?fields=${params}`).subscribe(entityResult => {
      if (entityResult['lead']) {
        this.data = entityResult['lead'];
      } else {
        this.data = entityResult;
      }
      ticketDetails?.current_user_permission ? this.dataShare.setPermission(ticketDetails.current_user_permission) : '';
      ticketDetails['name'] = this.data['name'];
      setTimeout(() => {
        this.dataShare.setStickyHeaderTitle({
          'page': 'summary', 'icon': 'icon3-ticket', 'data': ticketDetails, 'id': this.id,
          'filterKey': 'id'
        });
        this.breadcrumbService.addBreadcrumb({ type: 'Ticket Detail', label: this.data.name, url: this.router.url });
      }, 300);
    });
  }

  submitForm(data: any) {
    this.dataShare.setLoaderState({ loading: true });
    this.service.patchBaseURL('core/ticket/', this.id, data).subscribe(result => {
      if (result) {
        this.utilService.setToast('Ticket has been updated.','success');
      }
      this.isFormValid = false;
      this.dataShare.setPageReload(true);
      this.dataShare.setLoaderState({ loading: false });
    }, err => {
      this.utilService.setToast('Ticket has not been updated.','failure');
      this.dataShare.setLoaderState({ loading: false });
    });
  }

  ngOnDestroy(): void {
    this.routeSubscription.unsubscribe();
  }
}
