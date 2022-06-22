import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
import { AuthenticationService } from '../_services/authentication.service';
import { Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BasicComponent } from '../search-module/basic/basic.component';
import { AppConfig } from '../app.config';
import { ChangeProfileModalComponent } from './change-profile-modal/change-profile-modal.component';
import { ApiService } from '../_services/api.service';
import { DataShareService } from '../_services/dataShare.service';
import { ErrorHandlingService } from 'src/app/_services/error-handling.service';
import { PageComponentActionsService } from '../_services/pageConfig.service';
import { FormUtilService } from '../_services/form-util.service';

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
  
  constructor(private authService: AuthenticationService,
    private apiService: ApiService,
    public router: Router,
    private config: AppConfig,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private errorsHandling : ErrorHandlingService,
    private pageConfig: PageComponentActionsService,
    private formUtilService: FormUtilService) {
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
    this.apiService.getUserProfileDetails().subscribe(result => {
      this.logo = result.logo;
      this.name = result.first_name + ' ' + result.last_name;
      this.displayPicture = result.display_picture;

      if (!this.displayPicture) {
        this.ovalBgColor = this.dataShare.getRandomColor();
      }
    });
  }

  switchToOldUI() {
    window.open(this.config.baseUrl, "_blank");
  }

  getSwitchIcon() {
    return document.getElementById('switch').matches(':hover') ? './assets/icons/SwitchWhite.svg': './assets/icons/Switch.svg'
  }

  getCreateButtonConfig() {
    this.pageConfig.getButtonConfig('isSideHeader').subscribe(result => {
      if (result) {
        let buttonConfig = result.reverse();
        let x = {"id":72,"customFields":null,"object_state":[],"serializer_config_data":{"max_depth":3,"default_depth":1,"read_only_fields":null,"disable_update_for_fields":null},"content_type_id":1020,"content_type_name":"Add button config","current_user_permission":"admin","created_date":"2022-03-24T04:57:40.897278Z","modified_date":"2022-03-24T04:57:40.897285Z","is_deleted":false,"name":"Notification Center","key":"notificationCenter","type":"detailPage","formName":"0","sessionStorage":null,"redirectionURL":"/simulation","description":"tool drop down","meta":0,"isFeature":false,"icon_class":null,"icon_class_html":null,"identifier":[{"id":346,"created_date":"2022-03-17T04:36:16.003000Z","modified_date":"2022-03-17T04:36:16.003000Z","is_deleted":false,"name":"toolsSideHeader","description":"toolsSideHeader","parentUIElement":null}]}
this.toolConfig.push(x)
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

  get toolsActive() {
    return this.toolsPages.findIndex(el => this.router.url.includes(el)) > -1;
  }
}
