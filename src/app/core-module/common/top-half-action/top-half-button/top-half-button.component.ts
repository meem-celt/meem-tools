import { Component, OnInit, ViewChild, OnDestroy, AfterViewInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { Subscription } from 'rxjs';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-top-half-button',
  templateUrl: './top-half-button.component.html',
  styleUrls: ['./top-half-button.component.scss']
})
export class TopHalfButtonComponent implements OnInit, AfterViewInit, OnDestroy {
  isNotifyTeam = false;
  isPushToPTP = false;
  isInitiateVerification = false;
  pageId;
  includeIconRoutes = ['leadDetail', 'advertiser'];
  @ViewChild('closeConfirmModal', { static: true }) closeConfirmModal;
  cancelText = 'Cancel';
  submitText = 'Submit';
  confirmModalText;
  isSubmit = false;
  buttonText;
  selectedTeam: string = '';
  show: boolean = false;
  clientNameConventions = [];
  teams = [];
  typeName = 'lead';
  private routeSub: Subscription;
  constructor(private router: Router,
    private modalService: BsModalService,
    private api: ApiService,
    private preferences: PrefrencesService,
    private route: ActivatedRoute,
    private snackbarService: SnackbarService,
    private pageConfig: PageComponentActionsService,
    private clientNameConventionService: ClientNameConventionService,
    private utilService:UtilsService
  ) {
  }

  ngOnInit(): void {
    this.routeSub = this.route.params.subscribe(params => {
      this.pageId = params['id'];
    });

    this.preferences.getPreferences().subscribe(result => {
      let teams_mapping = JSON.parse(result[result.findIndex(x => x['name'] === "team_and_notification_types_mapping")]['value']);
      teams_mapping.forEach(el => {
        let key = Object.keys(el);
        el[key[0]]['name'] = key[0];
        this.teams.push(el[key[0]]);
      });
      if(this.teams && this.teams[0] && this.teams[0]['name']) {
        this.selectedTeam = this.teams[0]['name'];
      }
    });

    this.includeIconRoutes.forEach(route => {
      if (route === 'leadDetail' && this.router.url.includes(route)) {
        this.pageConfig.getPageComponentActions().subscribe(result => {
          const isNotifyTeam = result.findIndex(el => el.name === "notifyMSI");
          const pushToPTP = result.findIndex(el => el.name === "pushToPTP");
          if (isNotifyTeam > -1) {
            this.isNotifyTeam = true;
          } else {
            this.isNotifyTeam = false;
          }

          if (pushToPTP > -1) {
            this.isPushToPTP = true;
          } else {
            this.isPushToPTP = false;
          }
        });
      }
      if (route === 'advertiser' && this.router.url.includes(route)) {
        this.pageConfig.getPageComponentActions().subscribe(result => {
          const initiateVerification = result.findIndex(el => el.name === "initiateVerification");
          if (initiateVerification > -1) {
            this.isInitiateVerification = true;
          } else {
            this.isInitiateVerification = false;
          }
        });
      }
    });
  }

  ngAfterViewInit() {
    this.checkForClientNameConvention();
  }

  confirmModalDiscard() {
    this.modalService.hide(22);
  }

  openConfirmModal(text, team = null) {
    switch (text) {
      case 'isNotifyTeam':
        this.selectedTeam = team;
        this.confirmModalText = `Are you sure you want to notify the ${team} team?`;
        break;
      case 'pushToPTP':
        this.confirmModalText = 'Are you sure you want brief to push to PTP?';
        break;
      case 'initiateVerification':
        this.confirmModalText = 'Are you sure you want to initiate verification?'
        break;
    }
    this.buttonText = text;
    this.modalService.show(this.closeConfirmModal, { id: 22, class: 'modal-dialog-centered modal-md' });
  }

  checkForSumbit() {
    switch (this.buttonText) {
      case 'isNotifyTeam':
        this.notifyTeam();
        break;
      case 'pushToPTP':
        this.pushToPTP();
        break;
      case 'initiateVerification':
        this.initiateVerification();
        break;
    }
  }

  initiateVerification() {
    if (this.pageId) {
      let data = { 'advertiser_id': this.pageId };
      this.isSubmit = true;
      this.api.initiateVerification(data).subscribe(res => {
        if (res) {
          this.modalService.hide(22);
          this.isSubmit = false;
          if (res.id){
            setTimeout(() => {
              this.router.navigate([]).then(result => {window.open('tickets/ticketDetail/' + res.id, '_blank')});;
            }, 2500);
            this.utilService.setToast('Ticket created successfully','success');
          }
          if (res.is_notified){
            this.utilService.setToast("Notification email sent successfully",'success');
          }
        }
      }, () => {
        this.modalService.hide(22);
        this.isSubmit = false;
        this.utilService.setToast('Notify to team failed','error');
      });
    }
  }

  notifyTeam() {
    if (this.pageId) {
      let data = { 'lead_id': this.pageId, 'team_name': this.selectedTeam };
      this.isSubmit = true;
      this.api.notifyTeam(data).subscribe(res => {
        if (res) {
          this.modalService.hide(22);
          this.isSubmit = false;
          if (res.id){
            setTimeout(() => {
              this.router.navigate([]).then(result => {window.open('tickets/ticketDetail/' + res.id, '_blank')});;
            }, 2500);
            this.utilService.setToast('Ticket created successfully','success');
          }
          if (res.is_notified){
            this.utilService.setToast("Notification email sent successfully",'success');
          }
        }
      }, () => {
        this.modalService.hide(22);
        this.isSubmit = false;
        this.utilService.setToast('Notify to team failed','error');
      });
    }
  }

  pushToPTP() {
    if (this.pageId) {
      let data = {};
      data['lead_id'] = this.pageId;
      this.isSubmit = true;
      this.api.pushToPTP(data).subscribe(res => {
        if (res) {
          this.modalService.hide(22);
          this.isSubmit = false;
          this.utilService.setToast(res.message,'success');
        }
      }, (error) => {
        this.modalService.hide(22);
        this.isSubmit = false;
        this.utilService.setToast(error.error.message,'error');
      });
    }
  }

  ngOnDestroy() {
    this.routeSub.unsubscribe();
  }

  checkForClientNameConvention() {
    this.clientNameConventionService.getClientNameConventions().subscribe(result => {
      if (result && Array.isArray(result)) {
        let clientNameConventions = result;
        if (clientNameConventions && clientNameConventions.length > 0) {
          const index = clientNameConventions.findIndex(el => el.identifiers.toLowerCase() === this.typeName.toLowerCase());
          if (index >= 0) {
            this.typeName = clientNameConventions[index]['value'].toString();
          }
        }
      }
    });
  }
}