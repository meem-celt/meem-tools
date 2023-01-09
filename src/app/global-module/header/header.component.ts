import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ChangeProfileModalComponent } from './change-profile-modal/change-profile-modal.component';
import { SearchComponent } from '../search/search.component';
import { AppConfig } from 'src/app/app.config';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { MessagingService } from 'src/app/_services/messaging.service';
import { UserService } from 'src/app/_services/user.service';
import { ConfigurationModel } from 'src/app/_models/configuration.model';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  @ViewChild('changeProfileModal', { static: false }) changeProfileModal: ChangeProfileModalComponent;
  @ViewChild('scrollElement', { static: false }) scrollElement: ElementRef;
  displayPicture = '';
  logo = '';
  name = '';
  ovalBgColor = '';
  isScrollabled = false;
  createConfig = [];
  dashboardConfig = [];
  currentUrl = '';
  toolsPages = [];
  toolConfig = [];
  redirectURLConfig = [];
  
  constructor(
    private apiService: ApiService,
    public router: Router,
    public config: AppConfig,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private errorsHandling : ErrorHandlingService,
    private pageConfig: PageComponentActionsService,
    private formUtilService: FormUtilService,
    private messagingService: MessagingService,
    private userService: UserService) {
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
    });
    this.getDashboardConfig();
    this.getUserDetails();
    this.getCreateButtonConfig();
    this.getRedirectButtonConfig();
  }

  getUserDetails() {
    this.name = this.userService.userProfileDetails?.first_name + ' ' + this.userService.userProfileDetails?.last_name;
    this.logo = this.userService.userProfileDetails?.logo;
    this.displayPicture = this.userService.userProfileDetails?.display_picture;
    if (!this.displayPicture) {
      this.ovalBgColor = this.dataShare.getRandomColor();
    }
  }

  switchToOldUI() {
    window.open(this.config.baseUrl, "_blank");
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
    this.pageConfig.getButtonConfig('toolsSideHeader').subscribe(result => {
      if (result) {
        let buttonConfig = result.reverse();
        if (buttonConfig.length > 0) {
          this.toolConfig = buttonConfig;
          this.toolConfig.forEach(ele => {
            this.toolsPages.push('/' + ele.redirectionURL.split("/")[1]);
          })
        } else {
          this.toolConfig = [];
        }
      }
    });
  }

  getDashboardConfig() {
    this.apiService.getDashboard().subscribe(result => {
      if (result?.length) {
        this.dashboardConfig = result.map(el => { return { ...el.config, name: el.name }}).filter((el: any) => !el.hideFromDropdown).reverse();
      } else {
        this.dashboardConfig = [];
      }
    });
  }
  
  /* To redirect to old modules from Phoenix */
  getRedirectButtonConfig() {
    this.pageConfig.getButtonConfig('redirectURL').subscribe(result => {
      if (result) {
        let buttonConfig = result.reverse();
        if (buttonConfig.length > 0) {
          this.redirectURLConfig = buttonConfig;
        } else {
          this.redirectURLConfig = [];
        }
      }
    });
  }

  openCreateWizard(config: any) {
    if (config?.type) {
      this.formUtilService.setCreateEntityForm(config, false, {}, {});
    }
  }  

  logout() {
    this.checkForErrors();
    this.messagingService.deregisterDeviceWithPhoenix();
    localStorage.clear();
    sessionStorage.clear();
    this.router.navigateByUrl('/login');
  }

  openChangeModal() {
    this.changeProfileModal.openModal();
  }

  openSearch() {
    setTimeout(() => {
      this.modalService.show(SearchComponent, {id: 12, class: 'modal-lg modal-dialog-centered rounded' });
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

  get toolsActive() {
    return this.toolsPages.findIndex(el => this.router.url.includes(el)) > -1;
  }
}
