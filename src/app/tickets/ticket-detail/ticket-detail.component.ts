import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { bottomHalfLoadingAnimation, titleLoadingAnimation, topHalfLoadingAnimation } from 'src/app/shared-module/_shared-utility/dataLoadingAnimations';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-ticket-detail',
  templateUrl: './ticket-detail.component.html',
  styleUrls: ['./ticket-detail.component.scss'],
  animations: [titleLoadingAnimation, topHalfLoadingAnimation, bottomHalfLoadingAnimation],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class TicketDetailComponent implements OnInit, OnDestroy {
  id: number;
  end = 4;
  page: string;
  ticketDetails: any;
  loaded: boolean = false;
  entityData: any;
  isFormValid = false;
  metaDataConfig = {
    templateRows: 3,
    isDetailPage: true
  };
  submit = 0;
  reset = 0;
  routeSub: Subscription;

  constructor(private route: ActivatedRoute,
    private router: Router,
    private service: ApiService,
    private dataShare: DataShareService,
    private changeDetector: ChangeDetectorRef,
    private breadcrumbService: BreadcrumbService,
    private utilService: UtilsService) { }

  ngOnInit() {
    this.page = DatatableConfig.TICKET_DETAILS;
    this.routeSub = this.route.params.subscribe(params => {
      this.id = params['id'];
    });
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
    this.ticketDetails = result;
    this.loaded = true;
    if (this.ticketDetails) {
      // BE issue - ask to redo to avoid this
      if (this.ticketDetails['content_type']['model'] === 'lineitem') {
        this.ticketDetails['content_type']['model'] = 'lineItem';
      }
      let params = this.getParams(this.ticketDetails['content_type']['model']);
      this.service.getBaseURL(`core/${this.ticketDetails['content_type']['model']}/${this.ticketDetails['object_id']}/?fields=${params}`).subscribe(result => {
        if (result['lead']) {
          this.entityData = result['lead'];
        } else {
          this.entityData = result;
        }
        this.ticketDetails?.current_user_permission ? this.dataShare.setPermission(this.ticketDetails.current_user_permission) : '';
        this.ticketDetails['name'] = this.entityData['name'];
        this.dataShare.setStickyHeaderTitle({
          'page': 'summary', 'icon': 'icon3-ticket', 'data': this.ticketDetails, 'id': this.id,
          'filterKey': 'id'
        });
        this.breadcrumbService.addBreadcrumb({ type: 'Ticket Detail', label: this.entityData.name, url: this.router.url });
        this.changeDetector.detectChanges();
      })
    } else {
      this.dataShare.setStickyHeaderTitle({
        'page': 'summary', 'icon': 'icon3-ticket', 'data': this.ticketDetails, 'id': this.id,
        'filterKey': 'id'
      });
    }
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

  ngOnDestroy() {
    this.routeSub.unsubscribe();
  }
}
