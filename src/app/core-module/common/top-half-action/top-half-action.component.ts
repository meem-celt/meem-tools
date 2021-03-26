import { Component, OnInit, ChangeDetectorRef, ViewChild } from '@angular/core';
import { Router, NavigationStart, NavigationEnd, ActivatedRoute } from '@angular/router';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { ErrorHandlingService } from 'src/app/errors-handler/errors-handler/service/error-handling.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { adServerConfig } from 'src/app/_config/adServer.config';

@Component({
  selector: 'app-top-half-action',
  templateUrl: './top-half-action.component.html',
  styleUrls: ['./top-half-action.component.scss']
})
export class TopHalfActionComponent implements OnInit {
  reconIcon: boolean = false;
  excludedRoutes = ['campaignDetail'];
  includeReconIconRoutes = ['leadDetail','goalDetail'];
  includePushAdServer = ['campaignDetail'];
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
  cancelText = 'Cancel';
  submitText = 'Submit';
  icon;
  adServerPush = [];
  show = false;
  pushToMultipleGoals = false;
  adServer;
  campaignData;

  constructor(
    private router: Router,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private api: ApiService,
    private route: ActivatedRoute,
    private snackbarService: SnackbarService,
    private errorsHandling : ErrorHandlingService,
    private pageConfig: PageComponentActionsService,
  ) {
   this.route.params.subscribe(params => {
      this.pageId = params['id'];
    });

    this.excludedRoutes.forEach(route => {
      if (router.url.includes(route)) {
        this.hideIcon = true;
      }
    });

    this.includePushAdServer.forEach(route => {
      if (router.url.includes(route)) {
        this.pageConfig.getPageComponentActions().subscribe(result => {
          const isPushToAdServer = result.findIndex(el => el.name === "pushToAdServer");
          if (isPushToAdServer > -1) {
            let params = {};
            params['fields'] = 'id,name,adServer';
            params['depth'] = 2;
            this.api.getCampaignPushStatus(this.pageId).subscribe(res => {
                console.log(res)
            });
            this.api.getGoalsCountByCampaign(this.pageId).subscribe(goalCount => {
              if (goalCount) {
                this.api.getCampaignPushStatus(this.pageId).subscribe(campaignData => {
                  if(campaignData && campaignData.details) {
                    this.campaignData = campaignData;
                    this.isApproval = goalCount > 0 ? true : false;
                    this.buttonText = 'Push To Adserver';
                    // campaignData.adServer = ['DFP', 'VMax', 'Video Plaza']
                    this.confirmModalText =  campaignData.details.adServers.length === 1 ? `Are you sure you want to push this campaign to ${campaignData.details.adServers[0]} Ad Server?` : 'Are you sure you want to push this campaign to Ad Server?';
                    if(campaignData.details.adServers.length > 1) {
                      campaignData.details.adServers.forEach(adServer => {
                        const server = {type: adServer, name : `Push to ${adServer}`};
                        this.adServerPush.push(server);
                      });
                      this.pushToMultipleGoals = true;
                    }
                    if(campaignData.details.adServers.length === 1) {
                      this.adServer = {type: campaignData.details.adServers[0], 'name' : `Push to ${campaignData.details.adServers[0]}`}
                    }
                    this.cancelText = 'No';
                    this.submitText = 'Yes';
                    this.icon = 'icon2-pushed';
                  }
                });
              }
            });
          }
        });
      }
    });

    this.includeReconIconRoutes.forEach(route => {
      if (router.url.includes(route)) {
        this.reconIcon = true;
      }
      if(route === 'leadDetail') {
        this.pageConfig.getPageComponentActions().subscribe(result => {
          const isApproval = result.findIndex(el => el.name === "submitForApprovals");
          if(isApproval > -1) {
            this.api.getLineItemnCountByLeadId(this.pageId).subscribe(result => {
              if(result) {
                 this.isApproval = result > 0 ? true : false;
                 this.buttonText = 'Submit For Approval';
                 this.confirmModalText = 'Are you sure you want to submit the lead and all the line items under it for approval?';
              }
            }, err => {
              this.isApproval = false;
            });
          } else {
            this.api.getLineItemnCountByLeadId(this.pageId).subscribe(result => {
              if(result > 0) {
                this.api.getApprovalByLead(this.pageId).subscribe(approvalData => {
                    if(approvalData && approvalData.approvals_dict) {
                      if(!approvalData.approvals_dict.hasApproved && approvalData.approvals_dict.canApprove) {
                          this.isToBeApprove = true;
                          this.buttonText = 'Approve';
                          this.confirmModalText = 'Are you sure you want to approve the lead and all the line items under it?';
                          this.approverId =  approvalData.approvals_dict.approver_id;
                      } else {
                        this.isToBeApprove = false;
                      }
                    }
                }, err => {
                  this.isToBeApprove = false;
                });
              } else {
                this.isToBeApprove = false;
              }
            }, err => {
              this.isToBeApprove = false;
            });
          }
       }, (error) => {
        this.isApproval = false;
        this.isToBeApprove = false;
       });
      }
    });
  }

  ngOnInit(): void {
  }

  toggleRevenueReconcilation() {
    //open recon side pane in lead and goal detail page
    this.dataShare.toggleRevenueReconcilationPane({ 'isOpened': true, 'activeURL': this.router.url });
  }


  submitApprovalForLead() {
    this.isSubmit = true;
    this.api.submitApprovalForLead(this.pageId, {"lead_id":this.pageId}).subscribe(res => {
      if(res) {
        this.isSubmit = false;
        this.modalService.hide(22);
        if(res['errors'] && res['warnings']) {
          if(res['errors'].length > 0) {
            this.setErrors(res,'errors');
            if(res['errors'].length === 1) {
              this.setToast('There is one error in this workflow');
            } else {
              this.setToast('There are multiple errors in this workflow');
            }
          }
          if(res['warnings'].length > 0) {
            this.setErrors(res,'warnings');
            if(res['warnings'].length === 1) {
              this.setToast('There is one warning in this workflow');
            } else {
              this.setToast('There are multiple warnings in this workflow');
            }
          }
          if(res['errors'].length === 0 && res['warnings'].length === 0) {
            this.checkIfLeadHasError();
            this.setToast('Lead has been submitted for approvals successfully');
            setTimeout(() => {
              if(res && res['deal_id']) {
                window.open('/oms/deal-read/' + res['deal_id'], '_blank');
             }
            },2000)
          }   
        }
      }
    }, err => {
      if(err) {
        this.isSubmit = false;
        this.isToBeApprove = false;
        this.modalService.hide(22);
        this.setToast('Lead has not been submitted for approvals');
      }
    });
  }

  approveLead() {
    if(this.approverId) {
      this.isSubmit = true;
      let data = {
        "approver_id":  this.approverId,
        "approve": true
      }
      this.api.setApprovalStatus(this.pageId,data).subscribe(res => {
        if(res) {
          this.isSubmit = false;
          this.modalService.hide(22);
          this.setToast('Lead has not been approved succesfully');
        }
      }, err => {
        this.isSubmit = false;
        this.modalService.hide(22);
        this.setToast('Lead has not been approved');
      });
    }
  }
   

  setErrors(res,type) {
    this.api.getLeadCaptionData(this.pageId).subscribe(result => {
      if(result) {
        let data ={
          "name": result.name, 
          "type": 'lead', 
           "id": result.id, "errorsCount": res[type].length, "lastModified": new Date(), "errorDetails": res[type],
           "url" : "core/leadDetail/" + result.id
        }
        this.errorsHandling.add(data);
      }
    });
  }

  checkIfLeadHasError() {
    let errorsTable = JSON.parse(localStorage.getItem('errorTable'));
    if(errorsTable) {
      let isFound = errorsTable.findIndex( el => (el.id).toString() === this.pageId.toString());
      if(isFound > -1) {
         this.errorsHandling.remove(this.pageId);
      }
    }
  }

  confirmModalDiscard() {
    this.modalService.hide(22);
  }

  openConfirmModal() {
    this.modalService.show(this.closeConfirmModal, { id: 22, class: 'modal-dialog-centered modal-md' });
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
    if(this.pushToMultipleGoals) {
      if(opt === 'all Ad') {
        adServerIds = this.campaignData.details.adServers.map(el => {
          return adServerConfig.adServer[el].id;
        }).join();
      } else {
        adServerIds = adServerConfig.adServer[opt].id;
      }
    } else {
      adServerIds = adServerConfig.adServer[this.campaignData.details.adServers[0]].id;
    }
    this.api.pushCampaignToAdServer(this.pageId, adServerIds).subscribe(result => {
      if (result) {
        this.isSubmit = false;
        this.modalService.hide(22);
        if(result.flag) {
          this.setToast('Campaign has been pushed to adServer');
          this.dataShare.toggleCampaignPushAdServerStatus(true);
        }
        if (result.errorList) {
          let data = {
            "name": this.campaignData.name,
            "type": 'campaign',
            "id": this.pageId, "lastModified": new Date(), "errorsCount": result.errorList.length, "errorDetails": result.errorList,
            "url": "core/campaignDetail/" + this.pageId
          }
          this.errorsHandling.add(data);
          this.setToast('This Campaign cannot be pushed to Ad Server because it contains errors');
        }
      }
    }, () => {
      this.modalService.hide(22);
      this.isSubmit = false;
      this.setToast('Campaign has not been pushed to adServer');
    });
  }

  checkForSumbit() {
    switch(this.buttonText) {
      case('Submit For Approval') :
      this.submitApprovalForLead();

      case('Approve') :
      this.approveLead();

      case('Push To Adserver') :
      this.pushToAdServer(this.adServer);
    }
  }
  
  setConfirmationText(server) {
    this.confirmModalText = server.type === 'all Ad' ? `Are you sure you want to push this campaign to ${(server.type)} Servers?` : `Are you sure you want to push this campaign to ${(server.type)} Ad Server?`;
    this.adServer = server.type;
  }
}