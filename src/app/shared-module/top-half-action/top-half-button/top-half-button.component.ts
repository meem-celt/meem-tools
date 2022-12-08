import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { Subscription } from 'rxjs';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { MixpanelService } from 'src/app/_services/mixpanel.service';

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
  confirmModalText;
  isSubmit = false;
  buttonText;
  selectedTeam: string = '';
  show: boolean = false;
  clientNameConventions = [];
  teams = [];
  typeName = 'lead';
  routeSub: Subscription;

  constructor(private router: Router,
    private mixpanelService: MixpanelService,
    private api: ApiService,
    private preferences: PrefrencesService,
    private route: ActivatedRoute,
    private pageConfig: PageComponentActionsService,
    private dataShare: DataShareService,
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

  openConfirmModal(text, team = null) {
    var title: string;
    switch (text) {
      case 'isNotifyTeam':
        this.selectedTeam = team;
        title = "Notify " + team;
        this.confirmModalText = `Are you sure you want to notify the ${team} team?`;
        break;
      case 'pushToPTP':
        title = "Push To PTP";
        this.confirmModalText = 'Are you sure you want brief to push to PTP?';
        break;
      case 'initiateVerification':
        title = "Initiate Verification";
        this.confirmModalText = 'Are you sure you want to initiate verification?'
        break;
    }
    this.buttonText = text;
    this.dataShare.showDialogBox({
      icon: "icon2-warning",
      title: title,
      message: this.confirmModalText,
      actions: [
        {
          text: "Cancel",
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => {}
        }, {
          text: title,
          closeable: false,
          class: "btn btn-primary sbh-14 btn-lg",
          onClick: () => {
            this.checkForSubmit();
          }
        }
      ]
    });
  }

  checkForSubmit() {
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
      this.api.initiateVerification(data).subscribe({ next: res => {
        if (res) {
          this.isSubmit = false;
          this.dataShare.closeDialogBox();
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
        this.mixpanelWidgetEvent(this.buttonText, '', true, 'NA');
      }, error: error => {
        this.isSubmit = false;
        this.utilService.setToast('Notify to team failed','error');
        this.dataShare.closeDialogBox();
        this.mixpanelWidgetEvent(this.buttonText, '', false, error?.error?.message);
      }});
    }
  }

  notifyTeam() {
    if (this.pageId) {
      let data = { 'lead_id': this.pageId, 'team_name': this.selectedTeam };
      this.isSubmit = true;
      this.api.notifyTeam(data).subscribe({ next: res => {
        if (res) {
          this.isSubmit = false;
          this.dataShare.closeDialogBox();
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
        this.mixpanelWidgetEvent(this.buttonText, this.selectedTeam, true, 'NA');
      }, error: error => {
        this.isSubmit = false;
        this.utilService.setToast(error.error.message, 'error');
        this.dataShare.closeDialogBox();
        this.mixpanelWidgetEvent(this.buttonText, this.selectedTeam, false, error.error.message);
      }});
    }
  }

  pushToPTP() {
    if (this.pageId) {
      let data = {};
      data['lead_id'] = this.pageId;
      this.isSubmit = true;
      this.api.pushToPTP(data).subscribe({ next: res => {
        if (res) {
          this.isSubmit = false;
          this.utilService.setToast(res.message,'success');
          this.dataShare.closeDialogBox();
        }
        this.mixpanelWidgetEvent(this.buttonText, '', true, 'NA');
      }, error: error => {
        this.isSubmit = false;
        this.utilService.setToast(error.error.message,'error');
        this.dataShare.closeDialogBox();
        this.mixpanelWidgetEvent(this.buttonText, '', false, error.error.message);
      }});
    }
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(title: string, type: string, success: boolean, error: string) {
    let event = (title == 'isNotifyTeam' ? 'notifyTeamEvent' : (title == 'pushToPTP' ? 'pushPtpEvent' : 'initiateVerificationEvent'));
    if (title == 'isNotifyTeam') {
      this.mixpanelService[event](type, success, error, this.pageId.toString());
    } else {
      this.mixpanelService[event](success, error, this.pageId.toString());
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
