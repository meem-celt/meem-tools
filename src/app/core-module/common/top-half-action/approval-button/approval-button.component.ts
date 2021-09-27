import { Component, OnInit, ChangeDetectorRef, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ErrorHandlingService } from 'src/app/errors-handler/errors-handler/service/error-handling.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { PrefrencesService } from 'src/app/_services/preferences.service';
import { UtilsService } from 'src/app/_services/utils.service';
import { Subscription } from 'rxjs';
import { Utility } from '../../../../_helper/utils';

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
  @ViewChild('closeConfirmModal', { static: true }) closeConfirmModal;
  isApproval = false;
  isToBeApprove = false;
  pageId;
  isSubmit = false;
  isPushAdServer = false;
  buttonText;
  confirmModalText;
  approverId;
  isSubmitToCreateDeal = false;
  cancelText = 'Cancel';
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
  // For Button Dropdown
  buttonGroup = [{ name: 'Approve' }, { name: 'Revoke Approvals' }];
  isApprovalRequired: boolean;
  @Output() ifExist = new EventEmitter<{}>();
  lineItemsCount: Boolean;

  isShowSubmitForApproval = false;
  showSubmitToDealButton = false;
  currentUserUsername: string;

  private routeSub: Subscription;

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private api: ApiService,
    private route: ActivatedRoute,
    private snackbarService: SnackbarService,
    private errorsHandling: ErrorHandlingService,
    private pageConfig: PageComponentActionsService,
    private preferences: PrefrencesService,
    private cdr: ChangeDetectorRef,
    private utilService: UtilsService
  ) {
    this.excludedRoutes.forEach(route => {
      if (router.url.includes(route)) {
        this.hideIcon = true;
      }
    });

    this.preferences.getPreferences().subscribe(result => {
      this.adServerConfig = result[result.findIndex(x => x['name'] === "adserver_details_config")]['value'];
    });
    this.dataShare.getApprovalRequiredStatus().subscribe(result => {
      if (result) {
        this.loaded = false;
        this.checkForLeadApproval();
      }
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

    this.api.getUserProfileDetails().subscribe(result => {
      if (result && result.username) {
        this.currentUserUsername = result.username;
      }
    });
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  toggleRevenueReconcilation() {
    //open recon side pane in lead and goal detail page
    this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': true, 'activeURL': this.router.url });
  }

  setSubmitForApproval() {
    this.pageConfig.getPageComponentActions().subscribe(result => {
      const isApproval = result.findIndex(el => el.name === "submitForApprovals");
      this.isShowSubmitForApproval = isApproval > -1 ? true : false;
      if (isApproval > -1) {
        this.isSubmitToCreateDeal = false;
        this.ifExist.emit({'type': "isSubmitToCreateDeal", value : this.isSubmitToCreateDeal});
        const isCheckTypeForApprovals = result.findIndex(el => el.name.includes("isCheckTypeForApprovals"));
        if (isCheckTypeForApprovals > -1) {
          let params = {};
          if (result[isCheckTypeForApprovals] && result[isCheckTypeForApprovals].name) {
            params = { "lineitem_type__in": result[isCheckTypeForApprovals].name.split('=')[1] };
          }
          this.api.getLineItemnCountByLeadIdAndType(this.pageId, this.api.toQueryParams(params)).subscribe(result => {
            if (result) {
              this.isApproval = result > 0 ? true : false;
              this.ifExist.emit({'type': "isApproval", value : this.isApproval});
              this.buttonText = this.utilService.setClientNameConvention('Submit For Approval');
              this.submitText = this.utilService.setClientNameConvention('ApprovalConfirmButtonText') !== 'ApprovalConfirmButtonText' ? this.utilService.setClientNameConvention('ApprovalConfirmButtonText') : 'Submit';
              this.setSubmitApprovalConfirmModalText();
            }
          });
        } else {
          let confirmModalText = 'Are you sure you want to submit the ' + this.utilService.setClientNameConvention(this.typeName) + ' and all the line items under it for approval?';
          this.setApprovalButton(false, this.utilService.setClientNameConvention('Submit For Approval'), confirmModalText);
        }
      } else {
        let confirmModalText = 'Are you sure you want to submit the ' + this.utilService.setClientNameConvention(this.typeName) + ' and line items under it ?'
        this.setApprovalButton(true, this.utilService.setClientNameConvention('Submit For Approval') !== 'Submit For Approval' ? this.utilService.setClientNameConvention('Submit For Approval') : 'Submit', confirmModalText);
      }
    });
  }



  async checkForLeadApproval() {
    await this.checkForApprovalStatus().then(isApprovalRequired => {
      this.isApprovalRequired = isApprovalRequired;
      if (isApprovalRequired) {
         this.setSubmitForApproval()
      } else {
        this.pageConfig.getPageComponentActions().subscribe(result => {
          const isApproval = result.findIndex(el => el.name === "submitForApprovals");
          this.isShowSubmitForApproval = isApproval === -1 ? false : true;
          if (this.isShowSubmitForApproval) {
            this.api.getLineItemnCountByLeadId(this.pageId).subscribe(result => {
              if (result) {
                this.buttonGroup = [{ name: 'Approve' }, { name: 'Revoke Approvals' }];
                this.getApprovalStatus(this.pageId);
                this.isApproval = result > 0 ? true : false;
                this.loaded = result > 0 ? true : false;
                this.ifExist.emit({ 'type': "isApproval", value: this.isApproval });
                this.buttonText = 'Revoke Approvals';
                this.cancelText = 'Cancel';
                this.submitText = 'Revoke';
                this.confirmModalText = 'Are you sure you want to revoke approvals? This action will remove the approvals and the ' + this.utilService.setClientNameConvention(this.typeName) + ' has to be re-submitted for approvals.';
              }
            });
          } else {
            let confirmModalText = 'Are you sure you want to submit the ' + this.utilService.setClientNameConvention(this.typeName) + ' and line items under it ?'
            this.setApprovalButton(true, 'Submit', confirmModalText);
            this.showSubmitToDealButton = true;
          }
        });
      }
    });
  }

  getApprovalStatus(leadId) {
    let isApprovalForMe = false;
    this.api.getApprovalStatusByLead(leadId).subscribe(result => {
      if (result) {
        Object.keys(result.groups).forEach(key => {
          if (result.groups[key]['users'].some(el => el.user__username === this.currentUserUsername)) {
            isApprovalForMe = true;
            const isApproval = result.findIndex(el => el.name === "submitForApprovals");
            if (isApproval > - 1) {
              this.api.getLineItemnCountByLeadId(this.pageId).subscribe(result => {
                if (result) {
                  this.isApproval = result > 0 ? true : false;
                  this.ifExist.emit({ 'type': "isApproval", value: this.isApproval });
                  this.buttonText = 'Revoke Approvals';
                  this.cancelText = 'Cancel';
                  this.submitText = 'Revoke';
                  this.confirmModalText = 'Are you sure you want to revoke approvals? This action will remove the approvals and the ' + this.utilService.setClientNameConvention(this.typeName) + ' has to be re-submitted for approvals.';
                }
              });
            } else {
              this.setSubmitForApproval();
            }
          }
        });
        if (!isApprovalForMe) {
          this.buttonGroup = [{ name: 'Revoke Approvals' }];
        }
      }
    }, (error) => {
      if (!isApprovalForMe) {
        this.buttonGroup = [{ name: 'Revoke Approvals' }];
      }
    });
  }

  setApprovalButton(isSubmitToCreateDeal, buttonText, confirmModalText) {
    this.api.getLineItemnCountByLeadId(this.pageId).subscribe(result => {
      if (result) {
        this.isApproval = result > 0 ? true : false;
        this.loaded = result > 0 ? true : false;
        this.ifExist.emit({ 'type': "isApproval", value: this.isApproval });
        this.isSubmitToCreateDeal = isSubmitToCreateDeal;
        this.ifExist.emit({ 'type': "isSubmitToCreateDeal", value: this.isSubmitToCreateDeal });
        this.buttonText = buttonText;
        this.submitText = this.utilService.setClientNameConvention('ApprovalConfirmButtonText') !== 'ApprovalConfirmButtonText' ? this.utilService.setClientNameConvention('ApprovalConfirmButtonText') : 'Submit';
        this.setSubmitApprovalConfirmModalText();
      }
    });
  }

  async checkForApprovalStatus() {
    let isApprovalRequired = false;
    let params = { 'fields': 'id,approvalRequired' };
    await this.api.getLeadApprovalStatus(this.pageId, this.api.toQueryParams(params)).toPromise().then(res => {
      if (res) {
        if (res['approvalRequired']) {
          isApprovalRequired = res['approvalRequired'];
        }
        return isApprovalRequired;
      }
    });
    return isApprovalRequired;
  }

  submitApprovalForLead() {
    this.isSubmit = true;
    if (this.pageId) {
      this.api.submitApprovalForLead(this.pageId, { "lead_id": this.pageId }).subscribe(res => {
        if (res) {
          this.isSubmit = false;
          this.dataShare.closeDialogBox();
          if (res['errors'] && res['warnings']) {
            if (res['errors'].length > 0) {
              this.setErrors(res, 'errors');
              if (res['errors'].length === 1) {
                this.setToast('There is one error in this workflow');
              } else {
                this.setToast('There are multiple errors in this workflow');
              }
            }
            if (res['warnings'].length > 0) {
              this.setErrors(res, 'warnings');
              if (res['warnings'].length === 1) {
                this.setToast('There is one warning in this workflow');
              } else {
                this.setToast('There are multiple warnings in this workflow');
              }
            }
            if (res['errors'].length === 0 && res['warnings'].length === 0) {
              this.checkIfLeadHasError();
              this.setSubmitForApprovalToaster('success');
              this.checkForLeadApproval();
            }
          }
        }
      }, err => {
        if (err) {
          this.isSubmit = false;
          this.dataShare.closeDialogBox();
          this.setSubmitForApprovalToaster('error');
          this.loaded = false;
          this.checkForLeadApproval();
        }
      });
    }
  }

  approveLead() {
    if (this.approverId) {
      this.isSubmit = true;
      let data = {
        "approver_id": this.approverId,
        "approve": true
      }
      if (this.pageId) {
        this.api.setApprovalStatus(this.pageId, data).subscribe(res => {
          if (res) {
            this.isSubmit = false;
            this.dataShare.closeDialogBox();
            this.setToast(this.utilService.setClientNameConvention(this.typeName) + ' has been approved succesfully');
          }
        }, err => {
          this.isSubmit = false;
          this.dataShare.closeDialogBox();
          this.setToast(this.utilService.setClientNameConvention(this.typeName) + ' has not been approved');
        });
      }
    }
  }


  setErrors(res, type) {
    if (this.pageId) {
      this.api.getLeadCaptionData(this.pageId).subscribe(result => {
        if (result) {
          let data = {
            "name": result.name,
            "type": 'lead',
            "id": result.id, "errorsCount": res[type].length, "lastModified": new Date(), "errorDetails": res[type],
            "url": "core/leadDetail/" + result.id
          }
          this.errorsHandling.add(data);
        }
      });
    }
  }

  checkIfLeadHasError() {
    let errorsTable = JSON.parse(localStorage.getItem('errorTable'));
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
  setToast(msg) {
    this.snackbarService.add({
      msg: msg,
      action: [
        {
          text: "Close",
          onClick: () => {
            this.snackbarService.clear();
          }
        }],
      timeout: 2000
    });
  }

  pushToAdServer(opt) {
    this.isSubmit = true;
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

    if (adServerIds && this.pageId) {
      let context;
      if (this.includePushAdServerProposal.some(el => this.router.url.includes(el))) {
        context = 'proposal';
      } else if (this.includePushAdServerCampaign.some(el => this.router.url.includes(el))) {
        context = 'campaign';
      }
      this.api.pushCampaignORProposalToAdServer(context, this.pageId, adServerIds).subscribe(result => {
        if (result) {
          let isGoalPushStarted = false;
          let isError = false;
          this.isSubmit = false;
          this.dataShare.closeDialogBox();
          if (result.flag) {
            this.setToast(Utility.camelCaseToSentenceCase(context) + 'has been pushed to adServer');
            this.dataShare.toggleCampaignPushAdServerStatus(true);
          }
          result.forEach(serverData => {
            if (serverData.flag) {
              isGoalPushStarted = true;
            } else {
              if (serverData['errorMessage']) {
                this.setToast(serverData['errorMessage']);
              }
            }
            if (serverData.errorList) {
              isError = true;
              let data = {
                "name": this.campaignData.name,
                "type": context,
                "id": this.pageId, "lastModified": new Date(), "errorsCount": serverData.errorList.length, "errorDetails": serverData.errorList,
                "url": this.router.url
              }
              this.errorsHandling.add(data);
            }
          });
          if (isError) {
            this.setToast('This ' + Utility.camelCaseToSentenceCase(context) + ' cannot be pushed to Ad Server because it contains errors');
          }
          if (isGoalPushStarted) {
            this.dataShare.toggleCampaignPushAdServerStatus(true);
          }
        }
      }, () => {
        this.dataShare.closeDialogBox();
        this.isSubmit = false;
        this.setToast(Utility.camelCaseToSentenceCase(context) + ' has not been pushed to adServer');
      });
    }
  }

  revokeApprovals() {
    this.isSubmit = true;
    this.api.revokeLeadApprovals(this.pageId).subscribe(res => {
      if (res) {
        this.isSubmit = false;
        this.dataShare.closeDialogBox();
        this.setToast(this.utilService.setClientNameConvention(this.typeName) + ' has been revoked');
        this.checkForLeadApproval();
      }
    }, err => {
      if (err) {
        this.isSubmit = false;
        this.dataShare.closeDialogBox();
        this.setToast(this.utilService.setClientNameConvention(this.typeName) + ' has not been revoked');
      }
    });
  }

  checkForSumbit() {
    switch (this.buttonText) {
      case ('Submit For Approval'):
      case ('Submit'):
      case (this.utilService.setClientNameConvention('Submit For Approval')):
        this.submitApprovalForLead();
        break;
      case ('Approve'):
        this.approveLead();
        break;
      case ('Push To Adserver'):
        this.pushToAdServer(this.adServer);
        break;
      case ('Revoke Approvals'):
        this.revokeApprovals();
        break;
    }
  }

  setConfirmationText(server) {
    this.confirmModalText = server.type === 'all Ad' ? `Are you sure you want to push this campaign to ${(this.adServerPush.map(el => el.type).join(', '))} Servers?` : `Are you sure you want to push this campaign to ${(server.type)} Ad Server?`;
    this.adServer = server.type;
  }

  setConfigurationError() {
    this.isSubmit = false;
    this.dataShare.closeDialogBox();
    this.setToast('There is some problem with configuration. Please Check configuration');
  }

  checkPushToAdServer() {
    let context;
    if (this.includePushAdServerProposal.some(el => this.router.url.includes(el))) {
      context = 'proposal';
    } else if (this.includePushAdServerCampaign.some(el => this.router.url.includes(el))) {
      context = 'campaign';
    }
    if (context) {
      this.pageConfig.getPageComponentActions().subscribe(result => {
        const isPushToAdServer = result.findIndex(el => el.name === "pushToAdServer");
        if (isPushToAdServer > -1) {
          if (this.pageId) {
            this.api.getCampaignORProposalPushStatus(context, this.pageId).subscribe(pushData => {
              if (pushData && pushData.details) {
                this.campaignData = pushData;
                if (context === 'campaign') {
                  this.isApproval = pushData.goalsCount > 0 ? true : false;
                } else {
                  this.isApproval = pushData.hasOwnProperty('proposal_li_count') ? Boolean(pushData['proposal_li_count']) : false;
                }
                this.ifExist.emit({ 'type': "isApproval", value: this.isApproval });
                pushData.adServers = pushData.adServers.filter(el => el !== 'Fixed');
                //  this.pushToMultipleGoals = pushData.adServers.length > 1 ? true : false;
                this.isApprovalRequired = pushData.adServers.length > 1 ? false : true;
                this.loaded = true;
                this.buttonText = 'Push To Adserver';
                this.confirmModalText = pushData.adServers.length === 1 ? `Are you sure you want to push this campaign to ${pushData.adServers[0]} Ad Server?` : 'Are you sure you want to push this campaign to Ad Server?';
                if (pushData.adServers.length > 1) {
                  pushData.adServers.forEach(adServer => {
                    const server = { type: adServer, name: `Push to ${adServer}` };
                    this.adServerPush.push(server);
                  });
                }
                if (pushData.adServers.length === 1) {
                  this.adServer = { type: pushData.adServers[0], 'name': `Push to ${pushData.adServers[0]}` }
                }
                this.cancelText = 'No';
                this.submitText = 'Push';
                this.icon = 'icon2-pushed';
              }
            }, err => {
              if (err) {
                this.loaded = true;
              }
            });
          }
        }
      });
    }
  }

  openSidePaneorModal(option: string) {
    if (option === 'Approve') {
      this.dataShare.toggleApprovalPane({ 'isOpened': true, 'activeURL': this.router.url, 'id': this.pageId, 'name': 'Test Lead', 'page': 'leadDetails', 'tab': 'approvalPane' });
    } else {
      this.openConfirmModal();
    }
  }
  setSubmitApprovalConfirmModalText() {
    switch (this.buttonText) {
      case ('Push To DAM'):
        this.confirmModalText = 'Are you sure you want to push the ' + this.utilService.setClientNameConvention(this.typeName) + ' and all the line items to DAM?';
        break;
      case ('Submit'):
        this.confirmModalText = 'Are you sure you want to submit the ' + this.utilService.setClientNameConvention(this.typeName) + ' and line items under it ?';
        break;
      default:
        this.confirmModalText = 'Are you sure you want to submit the ' + this.utilService.setClientNameConvention(this.typeName) + ' and all the line items under it for approval?';
        break;
    }
  }

  setSubmitForApprovalToaster(msg) {
    if (msg === 'success') {
      switch (this.buttonText) {
        case ('Push To DAM'):
          this.utilService.setToast(this.utilService.setClientNameConvention(this.typeName) + ' pushed to DAM successfully', 'success');
          break;
        default:
          this.utilService.setToast(!this.isSubmitToCreateDeal ? this.utilService.setClientNameConvention(this.typeName) + ' has been submitted for approvals successfully' : this.utilService.setClientNameConvention(this.typeName) + ' submitted successfully', 'success');
          break;
      }
    } else {
      switch (this.buttonText) {
        case ('Push To DAM'):
          this.utilService.setToast(this.utilService.setClientNameConvention(this.typeName) + ' has not been pushed to DAM', 'error');
          break;
        default:
          this.utilService.setToast(!this.isSubmitToCreateDeal ? this.utilService.setClientNameConvention(this.typeName) + ' has not been submitted for approvals' : this.utilService.setClientNameConvention(this.typeName) + ' has not been submitted', 'error');
          break;
      }
    }
  }

  ngOnDestroy() {
    this.routeSub.unsubscribe();
  }
}