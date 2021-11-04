import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
import { AuthenticationService } from '../_services/authentication.service';
import { Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BasicComponent } from '../search-module/basic/basic.component';
import { MessagingService } from '../_services/messaging.service';
import { ChangeProfileModalComponent } from './change-profile-modal/change-profile-modal.component';
import { ApiService } from '../_services/api.service';
import { DataShareService } from '../_services/dataShare.service';
import { ErrorHandlingService } from '../errors-handler/errors-handler/service/error-handling.service';
import { WizardComponent } from '../wizard-module/wizard/wizard.component';
import { PageComponentActionsService } from '../_services/pageConfig.service';
import { BulkWizardComponent } from '../bulk-wizard-module/bulk-wizard/bulk-wizard.component';
import { WizardMainComponent } from '../wizard-single-entity/wizard-main/wizard-main.component'
// import { WizardComponent } from '../wizard-module/wizard/wizard.component';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {

  displayPicture: string = '';
  logo: string = '';
  name: string = '';
  ovalBgColor: string = '';
  @ViewChild('changeProfileModal', { static: false }) changeProfileModal: ChangeProfileModalComponent;
  @ViewChild('scrollElement', { static: false }) scrollElement: ElementRef;
  isScrollabled = false;
  createConfig = [];
  constructor(private authService: AuthenticationService,
    private apiService: ApiService,
    private router: Router,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private fcmService: MessagingService,
    private errorsHandling : ErrorHandlingService,
    private pageConfig: PageComponentActionsService,) {
      this.dataShare.getNewOrgLogo().subscribe(result => {
        if (result) {
          this.getUserDetails();
          this.dataShare.toggleNewOrgLogo(false);
        }
      })
    }

  ngOnInit(): void {
    this.dataShare.getNewOrgLogo().subscribe(result => {
      if (result) {
        this.getUserDetails();
        this.dataShare.toggleNewOrgLogo(false);
      }
    })
    this.getUserDetails();
    this.getCreateButtonConfig();
  }

  getUserDetails() {
    this.apiService.getUserProfileDetails().subscribe(result => {
      this.logo = result.logo;
      this.name = result.first_name + ' ' + result.last_name;
      this.displayPicture = result.display_picture;

      if (!this.displayPicture) {
        this.ovalBgColor = this.dataShare.getRandomColor();
      }
    });
  }

  getCreateButtonConfig() {
    this.pageConfig.getButtonConfig('isSideHeader').subscribe(result => {
      if (result) {
        let buttonConfig = result.reverse();
        if (buttonConfig.length > 0) {
          this.createConfig = buttonConfig;
        } else {
          this.createConfig = [];
        }
      }
    });
  }

  openCreateWizard(config) {
    if (config && config.type) {
      switch (config.type) {
        case 'singleEntityFormWizard':
          localStorage.removeItem(config.sessionStorage);
          this.modalService.show(WizardMainComponent, {
            id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
            ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key }
          });
          break;
        case 'formWizard':
          localStorage.removeItem(config.sessionStorage);
          this.modalService.show(WizardComponent, {
            id: 12, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
            ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key }
          });
          break;
        case 'bulkWizard':
          localStorage.removeItem(config.sessionStorage);
          this.modalService['data'] = {id: 14,name: config.key}
          this.modalService.show(BulkWizardComponent, {
            id: 14, class: 'modal-lg m-0 w-100 h-100 mw-100 wizard',
            ignoreBackdropClick: true, keyboard: false, initialState: { name: config.key }
          });
          break;
        case 'sidePane':
          this.dataShare.toggleAddState({ 'isOpened': true, 'activeURL': this.router.url, 'key': config.key, 'navigationUrl': config.redirectionURL });
          break;
        case 'lineItemWizard':
          localStorage.removeItem(config.sessionStorage);
          this.dataShare.toggleWizardState({ 'open': true, 'id': null, 'type': config.formName, 'title': config.name, 'createAnother': true, 'customDisplayData': false });
          break;
        default:
          break;  
      }
    }
  }  

  logout() {
    this.checkForErrors();
    this.authService.logout();
    this.router.navigateByUrl('/');
  }

  openChangeModal() {
    this.changeProfileModal.openModal();
  }

  openSearch() {
    if (this.modalService.getModalsCount() > 0) {
      this.modalService.hide(55);
    }
    setTimeout(() => {
      this.modalService.show(BasicComponent, {id: 55, class: 'modal-lg modal-dialog-centered rounded' });
    }, 100);
  }

  isScrollAbled() {
    this.isScrollabled = false;
    if (this.scrollElement.nativeElement.clientHeight < this.scrollElement.nativeElement.scrollHeight) {
      this.isScrollabled = true;
    }
  }

  checkForErrors() {
    let errorsTable = JSON.parse(sessionStorage.getItem('errorTable'));
    if (errorsTable) {
      this.errorsHandling.clear();
    }
  }
}
