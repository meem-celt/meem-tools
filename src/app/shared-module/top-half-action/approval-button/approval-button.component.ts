import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ApiService } from 'src/app/_services/api.service';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { lastValueFrom, Subscription } from 'rxjs';
import { MixpanelService } from 'src/app/_services/mixpanel.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
  selector: 'app-approval-button',
  templateUrl: './approval-button.component.html',
  styleUrls: ['./approval-button.component.scss']
})
export class ApprovalButtonComponent implements OnInit {
  reconIcon: boolean = false;
  excludedRoutes = ['campaignDetail'];
  includeReconIconRoutes = ['leadDetail', 'goalDetail'];
  includePushAdServerCampaign = ['campaignDetail'];
  includePushAdServerProposal = ['proposalDetail'];
  hideIcon = false;
  pageId;
  isSubmit = false;
  isPushAdServer = false;
  buttonText;
  confirmModalText;
  approverId;
  submitText = 'Submit';
  icon;
  adServerPush = [];
  show = false;
  pushToMultipleGoals = false;
  adServer;
  campaignData;
  loaded = false;
  adServerConfig;
  isLeadApprovalSubmit = false;
  typeName = 'lead';
  buttonGroup = [];
  lineItemsCount: Boolean;
  leadTypeProgrammatic: boolean;
  currentUserUsername: string;
  isSidestepAllowed: boolean;
  isShowApprovalButton: boolean;
  context = '';
  permission: string;
  adServerPushInProgress: boolean = false;
  private routeSub: Subscription;

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private api: ApiService,
    private route: ActivatedRoute,
    private errorsHandling: ErrorHandlingService,
    private pageConfig: PageComponentActionsService,
    private preferences: PrefrencesService,
    private utilService: UtilsService,
    private cdr: ChangeDetectorRef,
    private mixpanelService: MixpanelService
  ) {
    this.excludedRoutes.forEach(route => {
      if (router.url.includes(route)) {
        this.hideIcon = true;
      }
    });

    this.preferences.getPreferences().subscribe(result => {
      this.adServerConfig = result[result.findIndex(x => x['name'] === "adserver_details_config")]['value'];
    });

    this.setDataShareHooks(); 
  }

  setDataShareHooks() {
    this.dataShare.getApprovalRequiredStatus().subscribe(result => {
      if (result) {
        this.loaded = false;
        this.checkForLeadApproval();
      }
    });
    this.dataShare.getPushToAdserverButtonStatus().subscribe(result => {
      this.adServerPushInProgress = result;
    });
  }

  ngOnInit(): void {
    this.routeSub = this.route.params.subscribe(params => {
      this.pageId = params['id'];
    });

    this.checkPushToAdServer();

    this.includeReconIconRoutes.forEach(route => {
      if (this.router.url.includes(route)) {
        this.reconIcon = true;
      }
      if (route === 'leadDetail' && this.router.url.includes(route) && this.pageId) {
        this.checkForLeadApproval();
      }
    });

    let userDetails = JSON.parse(localStorage.getItem('userProfileDetails'));
    userDetails?.username ? this.currentUserUsername = userDetails.username : true;

    this.dataShare.getPermission().subscribe(permission=>{
      permission ? this.permission = permission : '';
    })
  }

  async checkForLeadApproval() {
    let params = {};
    params['fields'] = 'show_submit_for_approval_button,show_submit_to_deal_button';
    params['id'] = this.pageId;

    await lastValueFrom(this.api.getLead('', params)).then(res => {
      if (res && res['results'] && res['results'][0]) {
        this.isSidestepAllowed = res['results'][0]['show_submit_to_deal_button'];
        this.isShowApprovalButton = res['results'][0]['show_submit_for_approval_button'];
      } else {
        this.isSidestepAllowed = false;
        this.isShowApprovalButton = false;
      }
    });

    if (this.isShowApprovalButton) {
      await lastValueFrom(this.api.getApprovalStatusByLead(this.pageId)).then(result => {
        if (result) {
          if (result['no_approval_required']) {
            this.setSubmitForApproval();
          } else {
            let isApprovalForMe = false;
            Object.keys(result.groups).forEach(key => {
              if (result.groups[key]['users'].some(el => el.user__username === this.currentUserUsername)) {
                isApprovalForMe = true;
              }
            });
            if (isApprovalForMe) {
              this.buttonGroup = [{ name: 'Approve', value: 'Approve' }, { name: 'Revoke Approvals', value: 'Revoke Approvals' }];
            } else {
              this.buttonGroup = [{ name: 'Revoke Approvals', value: 'Revoke Approvals' }];
            }
            this.setSubmitOms();
            this.loaded = true;
          }
        }
      });
    } else {
      this.setSubmitText('Submit To OMS', 'Submit');
    }
    this.cdr.detectChanges();
  }

  setSubmitForApproval() {
    this.pageConfig.getPageComponentActions().subscribe(result => {
      const isApproval = result.findIndex(el => el.name === "submitForApprovals");
      if (isApproval > -1) {
        const isCheckTypeForApprovals = result.findIndex(el => el.name.includes("isCheckTypeForApprovals"));
        if (isCheckTypeForApprovals > -1) {
          let params = {};
          if (result[isCheckTypeForApprovals] && result[isCheckTypeForApprovals].name) {
            params = { "lineitem_type__in": result[isCheckTypeForApprovals].name.split('=')[1] };
          }
          this.api.getLineItemnCountByLeadIdAndType(this.pageId, this.api.toQueryParams(params)).subscribe(result => {
            if (result) {
              this.setSubmitText('Submit To OMS', 'Submit');
            }
          });
        } else {
          this.setSubmitText('Submit For Approval', 'Submit For Approval');
        }
      } else {
        this.setSubmitText('Submit To OMS', 'Submit');
      }
    });
  }

  async setSubmitText(name: string, value: string) {
    this.buttonGroup = [{ name: await this.utilService.setClientNameConvention(name), value: value }];
    this.loaded = true;
    this.cdr.detectChanges();
  }

  async setSubmitOms() {
    if (this.isSidestepAllowed) {
      if (this.buttonGroup.findIndex(el => el.value == 'Submit To OMS') == -1) {
        this.buttonGroup.push({ name: this.utilService.setClientNameConvention('Submit To OMS'), value: 'Submit To OMS' });
      }
  
      await lastValueFrom(this.api.getBaseURL('core/lead/?fields=id,name&leadType__name__in=Programmatic Guaranteed,Preferred Deal&id=' + this.pageId)).then((result) => {
        this.leadTypeProgrammatic = (result && result['results'] && result['results'].length > 0) ? true : false;
      });
    } else {
      if (this.buttonGroup.findIndex(el => el.value == 'Submit To OMS') != -1) {
        this.buttonGroup.splice(this.buttonGroup.findIndex(el => el.value == 'Submit To OMS'), 1);
      }
    }
    this.cdr.detectChanges();
  }

  submitApprovalForLead() {
    this.isSubmit = true;
    if (this.pageId) {
      this.api.submitApprovalForLead(this.pageId, { "lead_id": this.pageId }).subscribe({ next: res => {
        if (res) {
          this.isSubmit = false;
          this.dataShare.closeDialogBox();
          this.checkForLeadApproval();
          this.checkErrors(res, 200, () => { });
          this.setSubmitForApprovalToaster('success');
          this.mixpanelWidgetEvent('approval', 'Submitted', true, ['NA']);
          // this.autoCreateTicket();
          if (this.buttonText == 'Submit For Approval') {
            this.dataShare.setPageReload(true);
          }
        }
      }, error: err => {
        this.isSubmit = false;
        this.dataShare.closeDialogBox();
        this.checkForLeadApproval();
        this.loaded = false;
        this.checkErrors(err['error'], err['status'], () => { this.setSubmitForApprovalToaster('error'); });
        this.mixpanelWidgetEvent('approval', 'Submitted', false, this.utilService.errorToList(err['error']));
      }});
    }
  }

  // autoCreateTicket() {
  //   let data = { "auto_create_config_action": "EXECUTE_RO", "object_id": this.pageId };
  //   this.api.autoCreateTicket(data).subscribe({ next: result => {
  //     if (result.status) {
  //       this.utilService.setToast(result.message, 'success');
  //     }
  //   }, error: error => {
  //     this.utilService.setToast(error, 'error');
  //   }});
  // }

  submitToOms() {
    this.isSubmit = true;
    if (this.pageId) {
      this.api.postBaseURL('core/lead/' + this.pageId + '/submit_to_deal/', { "lead_id": this.pageId }).subscribe({ next: res => {
        this.isSubmit = false;
        this.dataShare.closeDialogBox();
        this.setSubmitForApprovalToaster('success');
        // this.autoCreateTicket();
        this.mixpanelWidgetEvent('approval', 'Submitted to OMS', true, ['NA']);
      }, error: err => {
        this.isSubmit = false;
        this.dataShare.closeDialogBox();
        this.loaded = false;
        this.checkErrors(err['error'], err['status'], () => { this.setSubmitForApprovalToaster('error'); });
        this.mixpanelWidgetEvent('approval', 'Submitted to OMS', false, this.utilService.errorToList(err['error']));
      }});
    }
  }

  checkErrors(res: any, status: number, messageFunction?: Function, fromPushToAdserver: boolean = false) {
    if(res && ((res['errors'] && res['errors'].length > 0) || (res['warnings'] && res['warnings'].length > 0))) {
      this.utilService.setErrors(res)
    }
    
    if(fromPushToAdserver) {
      this.utilService.showErrorsOnPushToAdserver(this.context, this.pageId);
    }
    
    if (res && status && ![401, 403].includes(status) && res['message']) {
      this.utilService.setToast(res['message'], 'error');
    } else {
      messageFunction();
    }
  }

  checkIfLeadHasError() {
    let errorsTable = JSON.parse(sessionStorage.getItem('errorTable'));
    if (errorsTable) {
      let isFound = errorsTable.findIndex(el => (el.id).toString() === this.pageId.toString());
      if (isFound > -1) {
        this.errorsHandling.remove(this.pageId);
      }
    }
  }

  openConfirmModal() {
    this.dataShare.showDialogBox({
      icon: 'icon2-warning',
      title: this.submitText + ' Confirmation',
      message: this.confirmModalText,
      actions: [
        {
          text: 'Cancel',
          class: "btn btn-light btn-lg sbh-14 d-color mr-2",
          onClick: () => { }
        }, {
          text: this.submitText,
          class: "btn btn-primary sbh-14 btn-lg",
          closeable: false,
          onClick: () => {
            this.checkForSumbit();
          }
        }
      ]
    });
  }

  async pushToAdServer(opt) {
    this.isSubmit = true;
    this.adServerPushInProgress = true;
    let adServerIds = '';
    if (this.pushToMultipleGoals) {
      if (opt === 'all Ad') {
        adServerIds = this.campaignData.adServers.map(el => {
          if (this.adServerConfig[el.replace(/\s/g, "").toLowerCase()]) {
            return this.adServerConfig[el.replace(/\s/g, "").toLowerCase()].id;
          }
        }).join();
      } else {
        if (this.adServerConfig[opt.replace(/\s/g, "").toLowerCase()]) {
          adServerIds = this.adServerConfig[opt.replace(/\s/g, "").toLowerCase()].id;
        } else {
          this.setConfigurationError();
        }
      }
    } else {
      let server = (this.campaignData.adServers[0].replace(/\s/g, "")).toLowerCase();
      if (this.adServerConfig[server]) {
        adServerIds = this.adServerConfig[server].id;
      } else {
        this.setConfigurationError();
      }
    }

    this.dataShare.closeDialogBox();
    this.isSubmit = false;

    if (adServerIds && this.pageId) {
      this.api.pushCampaignORProposalToAdServer(this.context, this.pageId, adServerIds).subscribe({ next: result => {
        if (result) {
          this.dataShare.toggleCampaignPushAdServerStatus(true);
          this.mixpanelWidgetEvent('push', (this.context === 'proposal' ? 'Proposal' : 'Campaign'), true, ['NA']);
        }
      }, error: err => {
        this.adServerPushInProgress = false;
        if (err && err['error'] && err['error']['errors'] && err['error']['errors'].length > 0) {
          if (err['error']['warnings']) {
            delete err['error']['warnings'];
          }
          this.checkErrors(err['error'], err['status'], () => { }, true);
          this.utilService.setToast('This ' + this.context + ' cannot be pushed to Adserver because it contains errors', 'error');
          this.mixpanelWidgetEvent('push', (this.context === 'proposal' ? 'Proposal' : 'Campaign'), false, this.utilService.errorToList(err['error']));
        } 
      }});
    }
  }

  revokeApprovals() {
    this.isSubmit = true;
    this.api.revokeLeadApprovals(this.pageId).subscribe(res => {
      if (res) {
        this.isSubmit = false;
        this.dataShare.closeDialogBox();
        this.utilService.setToast('Approvals have been revoked successfully', 'success');
        this.checkForLeadApproval();
        this.dataShare.setPageReload(true);
        this.mixpanelWidgetEvent('approval', 'Revoked', true, ['NA']);
      }
    }, err => {
      if (err) {
        this.isSubmit = false;
        this.dataShare.closeDialogBox();
        this.checkErrors(err['error'], err['status'], () => { this.utilService.setToast('Approvals have not been revoked', 'error'); });
        this.mixpanelWidgetEvent('approval', 'Revoked', false, this.utilService.errorToList(err['error']));
      }
    });
  }

  checkForSumbit() {
    switch (this.buttonText) {
      case ('Submit For Approval'):
      case ('Submit'):
        this.submitApprovalForLead();
        break;
      case ('Push To Adserver'):
        this.pushToAdServer(this.adServer);
        break;
      case ('Revoke Approvals'):
        this.revokeApprovals();
        break;
      case ('Submit To OMS'):
        this.submitToOms();
        break;
    }
  }

  setConfigurationError() {
    this.isSubmit = false;
    this.adServerPushInProgress = false;
    this.dataShare.closeDialogBox();
    this.utilService.setToast('There is some problem with configuration. Please Check configuration', 'error');
  }

  checkPushToAdServer() {
    if (this.includePushAdServerProposal.some(el => this.router.url.includes(el))) {
      this.context = 'proposal';
    } else if (this.includePushAdServerCampaign.some(el => this.router.url.includes(el))) {
      this.context = 'campaign';
    }
    if (this.context) {
      this.pageConfig.getPageComponentActions().subscribe(result => {
        const isPushToAdServer = result.findIndex(el => el.name === "pushToAdServer");
        if (isPushToAdServer > -1) {
          if (this.pageId) {
            this.api.getCampaignORProposalPushStatus(this.context, this.pageId).subscribe({ next: async pushData => {
              if (pushData && pushData.details) {
                this.campaignData = pushData;
                if (this.context === 'campaign') {
                  this.pushToMultipleGoals = pushData.goalsCount > 0 ? true : false;
                } else {
                  this.pushToMultipleGoals = pushData.hasOwnProperty('proposal_li_count') ? Boolean(pushData['proposal_li_count']) : false;
                }
                pushData.adServers = pushData.adServers.filter(el => el !== 'Fixed');
                this.pushToMultipleGoals = pushData.adServers.length > 0 ? true : false;
                this.loaded = true;
                if (pushData.adServers.length > 0) {
                  pushData.adServers.forEach(adServer => {
                    const server = { type: adServer, name: `Push to ${adServer}` };
                    this.adServerPush.push(server);
                  });
                  this.buttonText = await this.utilService.setClientNameConvention('Push To Adserver');

                  let adServerIds = '';
                  if (pushData.adServers.length > 1) {
                    adServerIds = pushData.adServers.map(el => {
                      if (this.adServerConfig[el.replace(/\s/g, "").toLowerCase()]) {
                      return this.adServerConfig[el.replace(/\s/g, "").toLowerCase()].id;
                      }
                    }).join();
                  } else {
                    let server = (pushData.adServers[0].replace(/\s/g, "")).toLowerCase();
                    adServerIds = this.adServerConfig[server].id;
                  }
                  if (this.context === 'campaign') {
                    lastValueFrom(this.api.getCampaign(this.pageId + '/validate_campaign/', { adserver_ids: adServerIds })).then((res) => {
                      if (res && res['warnings'] && res['warnings'].length > 0) {
                        if (res['errors']) {
                          delete res['errors'];
                        }
              
                        this.utilService.setErrors(res);
                      }
                    });
                  } else {
                    lastValueFrom(this.api.getProposal(this.pageId + '/validate_proposal_for_push', { adserver_ids: adServerIds })).then((res) => {
                      if (res && res['warnings'] && res['warnings'].length > 0) {
                        if (res['errors']) {
                          delete res['errors'];
                        }
              
                        this.utilService.setErrors(res);
                      }
                    });
                  }
                }
                this.icon = 'icon2-pushed';
              }
            }, error: err => {
              if (err) {
                this.loaded = true;
              }
            }});
          }
        }
      });
    }
  }

  async openSidePaneorModal(option: string) {
    this.show = false;

    if (option === 'Approve') {
      this.dataShare.toggleCommonSidePaneState({ 'isOpened': true, 'id': this.pageId, 'paneType': DatatableConfig.APPROVALPANE, 'showLeadSummary': false, 'tab': 'Approvals' });
    } else {
      this.buttonText = option;

      switch (option) {
        case 'Submit':
          this.confirmModalText = 'Are you sure you want to submit this ' + await this.utilService.setClientNameConvention(this.typeName) + ' and its corresponding line items to OMS?';
          this.submitText = await this.utilService.setClientNameConvention('Submit To OMS');
          break;
        case 'Submit To OMS':
          if (this.leadTypeProgrammatic) {
            this.confirmModalText = 'Are you sure you want to sidestep approvals? Doing this will allow you to create proposals and proposal lineitems for this ' + await this.utilService.setClientNameConvention(this.typeName) + '. Please note that the ' + await this.utilService.setClientNameConvention(this.typeName) + ' needs to be approved before pushing to the Adserver.';
          } else {
            this.confirmModalText = 'Are you sure you want to sidestep approvals? Doing this will allow you to create campaigns and goals in the system. Please note that this is only temporary and approvals are required to push to Adserver.';
          }
          this.submitText = await this.utilService.setClientNameConvention('Submit To OMS');
          break;
        case 'Revoke Approvals':
          this.confirmModalText = 'Are you sure you want to revoke approvals? This action will remove the approvals and the ' + await this.utilService.setClientNameConvention(this.typeName) + ' has to be re-submitted for approvals.';
          this.submitText = 'Revoke';
          break;
        case 'Submit For Approval':
          if (await this.utilService.setClientNameConvention('Submit For Approval') == 'Push To DAM') {
            this.confirmModalText = 'Are you sure you want to push the ' + await this.utilService.setClientNameConvention(this.typeName) + ' and all the line items to DAM?';
          } else {
            this.confirmModalText = 'Are you sure you want to submit the ' + await this.utilService.setClientNameConvention(this.typeName) + ' and all the line items under it for approval?';
          }
          this.submitText = (await this.utilService.setClientNameConvention('ApprovalConfirmButtonText') !== 'ApprovalConfirmButtonText') ? await this.utilService.setClientNameConvention('ApprovalConfirmButtonText') : 'Submit';
          break;
        default:
          this.adServer = option;
          if (option === 'all Ad') {
            if (this.adServerPush.length > 1) {
              this.confirmModalText = `Are you sure you want to push this ${this.context} to ${this.adServerPush.map(el => el.type).join(', ')} Servers?`;
            } else {
              this.confirmModalText = `Are you sure you want to push this ${this.context} to ${this.adServerPush[0]['type']} Adserver?`;
              this.adServer = this.adServerPush[0]['type'];
            }
          } else {
            this.confirmModalText = `Are you sure you want to push this ${this.context} to ${option} Adserver?`;
          }
          this.submitText = 'Push';
          this.buttonText = 'Push To Adserver';
          break;
      }

      this.openConfirmModal();
    }
  }

  async setSubmitForApprovalToaster(msg) {
    if (msg === 'success') {
      switch (this.buttonText) {
        case ('Submit To OMS'):
          if (this.leadTypeProgrammatic) {
            this.utilService.setToast('Approvals have been successfully sidestepped. You will now be able to create proposals and proposal lineitems', 'success');
          } else {
            this.utilService.setToast('Approvals have been successfully sidestepped. You will now be able to create campaigns and goals', 'success');
          }
          break;
        case ('Submit'):
          this.utilService.setToast(await this.utilService.setClientNameConvention(this.typeName) + ' has been submitted successfully', 'error');
          break;
        default:
          if (await this.utilService.setClientNameConvention('Submit For Approval') == 'Push To DAM') {
            this.utilService.setToast(await this.utilService.setClientNameConvention(this.typeName) + ' pushed to DAM successfully', 'success');
          } else {
            this.utilService.setToast(await this.utilService.setClientNameConvention(this.typeName) + ' has been submitted for approvals successfully', 'error');
          }
          break;
      }
    } else {
      switch (this.buttonText) {
        case ('Submit To OMS'):
          this.utilService.setToast('Approvals have not been sidestepped', 'error');
          break;
        case ('Submit'):
          this.utilService.setToast(await this.utilService.setClientNameConvention(this.typeName) + ' has not been submitted', 'error');
          break;
        default:
          if (await this.utilService.setClientNameConvention('Submit For Approval') == 'Push To DAM') {
            this.utilService.setToast(await this.utilService.setClientNameConvention(this.typeName) + ' has not been pushed to DAM', 'error');
          } else {
            this.utilService.setToast(await this.utilService.setClientNameConvention(this.typeName) + ' has not been submitted for approvals', 'error');
          }
          break;
      }
    }
  }

  // Function for Mixpanel Tracking
  mixpanelWidgetEvent(title: string, type: string, success: boolean, error: string[]) {
    if (title == 'approval') {
      this.mixpanelService.approvalEvent(type, success, error, this.pageId.toString());
    } else {
      this.mixpanelService.pushEvent(type, success, error, this.pageId.toString());
    }
  }

  ngOnDestroy() {
    this.routeSub.unsubscribe();
  }
}
