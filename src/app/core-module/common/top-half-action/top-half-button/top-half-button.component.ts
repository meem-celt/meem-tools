import { Component, OnInit, ViewChild, OnDestroy, AfterViewInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/_services/api.service';
import { SnackbarService } from 'src/app/snackbar/service/snackbar.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { Subscription } from 'rxjs';
import { ClientNameConventionService } from 'src/app/_services/clientNameConvention.service';

@Component({
  selector: 'app-top-half-button',
  templateUrl: './top-half-button.component.html',
  styleUrls: ['./top-half-button.component.scss']
})
export class TopHalfButtonComponent implements OnInit, AfterViewInit, OnDestroy {
  isNotifyMSI = false;
  isPushToPTP = false;
  pageId;
  includeIconRoutes = ['leadDetail'];
  @ViewChild('closeConfirmModal', { static: true }) closeConfirmModal;
  cancelText = 'Cancel';
  submitText = 'Submit';
  confirmModalText;
  isSubmit = false;
  buttonText;
  clientNameConventions = [];
  typeName = 'lead';
  private routeSub: Subscription;
  constructor(private router: Router,
    private modalService: BsModalService,
    private api: ApiService,
    private route: ActivatedRoute,
    private snackbarService: SnackbarService,
    private pageConfig: PageComponentActionsService,
    private clientNameConventionService: ClientNameConventionService
     ) {
  }

  ngOnInit(): void {
    this.routeSub = this.route.params.subscribe(params => {
      this.pageId = params['id'];
    });

    this.includeIconRoutes.forEach(route => {
      if (route === 'leadDetail' && this.router.url.includes(route)) {
        this.pageConfig.getPageComponentActions().subscribe(result => {
          const isNotifyMSI = result.findIndex(el => el.name === "notifyMSI");
          const pushToPTP = result.findIndex(el => el.name === "pushToPTP");
          if (isNotifyMSI > -1) {
            this.isNotifyMSI = true;
          } else {
            this.isNotifyMSI = false;
          }  

          if (pushToPTP > -1) {
            this.isPushToPTP = true;
          } else {
            this.isPushToPTP = false;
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

  openConfirmModal(text) {
    this.buttonText = text;
    this.confirmModalText = text === 'notifyMSI' ? 'Are you sure you want to notify the MSI team?' : 'Are you sure you want brief to push to PTP?';
    this.modalService.show(this.closeConfirmModal, { id: 22, class: 'modal-dialog-centered modal-md' });
  }

  checkForSumbit() {
    switch (this.buttonText) {
      case ('notifyMSI'):
        this.notifyMSITeam();
        break;
      case ('pushToPTP'):
        this.pushToPTP();
        break;
    }
  }

  notifyMSITeam() {
    if(this.pageId) {
      let data = {'lead_id' : this.pageId};
      this.isSubmit = true;
      this.api.notifyMSIteam(data).subscribe(res => {
        if(res){
         // window.open('tickets/ticketDetail/' + res.id, '_blank');
          this.modalService.hide(22);
          this.isSubmit = false;
          this.setToast('Ticket successfully created');    
        }
      }, () => {
        this.modalService.hide(22);
        this.isSubmit = false;
        this.setToast('Notify to MSI team failed');   
      });
    }
  }

  pushToPTP() {
    if(this.pageId) {
      let data = new FormData();
      data.append('lead_id', this.pageId);
      this.isSubmit = true;
      this.api.pushToPTP(data).subscribe(res => {
        if(res){
          this.modalService.hide(22);
          this.isSubmit = false;
          if(res.flag && res.message) { this.setToast(res.message); }
          if(!res.flag && res.message) { this.setToast(res.message); }
        }
      }, () => {
        this.modalService.hide(22);
        this.isSubmit = false;
        this.setToast(`There was an error in creating the ` + this.typeName);   
      });
    }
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

  ngOnDestroy() {
    this.routeSub.unsubscribe();
  }

  checkForClientNameConvention() {
    this.clientNameConventionService.getClientNameConventions().subscribe(result => {
      if (result && Array.isArray(result)) {
        let clientNameConventions = result;
        if(clientNameConventions && clientNameConventions.length > 0) {
          const index = clientNameConventions.findIndex(el => el.identifiers.toLowerCase() === this.typeName.toLowerCase());
          if (index >= 0) {
            this.typeName = clientNameConventions[index]['value'].toString();
          }  
        }
      }
    });
  }
}