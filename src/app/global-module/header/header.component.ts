import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
import { AuthenticationService } from 'src/app/_services/authentication.service';
import { Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BasicComponent } from 'src/app/search-module/basic/basic.component';
import { AppConfig } from 'src/app/app.config';
import { ChangeProfileModalComponent } from './change-profile-modal/change-profile-modal.component';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { LogoService } from 'src/app/_services/logo.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  @ViewChild('changeProfileModal', { static: false }) changeProfileModal: ChangeProfileModalComponent;
  @ViewChild('scrollElement', { static: false }) scrollElement: ElementRef;
  displayPicture: string = '';
  logo: string = '';
  name: string = '';
  ovalBgColor: string = '';
  isScrollabled = false;
  createConfig = [];
  dashboardConfig = [];
  currentUrl = '';
  toolsPages = [];
  toolConfig = [];
  redirectURLConfig = [];
  logoCounter = 0;
  
  constructor(private authService: AuthenticationService,
    private apiService: ApiService,
    public router: Router,
    private config: AppConfig,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private errorsHandling : ErrorHandlingService,
    private pageConfig: PageComponentActionsService,
    private formUtilService: FormUtilService,
    private logoService: LogoService) {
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
    this.setLogo()
    let userDetails = JSON.parse(localStorage.getItem('userProfileDetails'));
    this.name = userDetails?.first_name + ' ' + userDetails?.last_name;
  }

  setLogo() {
    if (this.logoService.logoData || this.logoCounter > 10) {
      this.logo = this.logoService.logoData?.logo;
      this.displayPicture = this.logoService.logoData?.display_picture;
      if (!this.displayPicture) {
        this.ovalBgColor = this.dataShare.getRandomColor();
      }
    } else {
      setTimeout(() => {
        this.logoCounter += 1;
        this.setLogo();
      }, 300);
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
    this.apiService.getDashboard('fields=id,display_name').subscribe((result: any) => {
      if (result && result.length > 0) {
        this.dashboardConfig = result.reverse();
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

  openDashboard(dashboardID: string) {
    this.router.navigateByUrl('/dashboard/' + dashboardID);
  }
  
  openRedirectURL(url) {
    window.open(this.config.baseUrl + url, '_blank');
  }

  openCreateWizard(config) {
    if (config && config.type) {
      this.formUtilService.setCreateEntityForm(config, false, {}, {});
    }
  }  

  logout() {
    this.checkForErrors();
    localStorage.clear();
    sessionStorage.clear();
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

  get toolsActive() {
    return this.toolsPages.findIndex(el => this.router.url.includes(el)) > -1;
  }
}
