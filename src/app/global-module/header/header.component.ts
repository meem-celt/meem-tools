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
import { StartupService } from 'src/app/_services/startUp.service';
import { UserService } from 'src/app/_services/user.service';
import { lastValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';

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
    private startUpService: StartupService,
    private userService: UserService) { }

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
  }

  getUserDetails() {
    this.name = this.userService.userProfileDetails?.first_name + ' ' + this.userService.userProfileDetails?.last_name;
    this.logo = this.startUpService.startupData?.logo;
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
  }

  getDashboardConfig() {
    this.apiService.getConfiguration('type=Dashboard').subscribe(result => {
      if (result?.length) {
        this.dashboardConfig = result.map(el => { return { ...el.config, name: el.name }});
        this.dashboardConfig = this.dashboardConfig.filter(el => !el.hideFromDropdown);
        this.dashboardConfig.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      } else {
        this.dashboardConfig = [];
      }
    });
  }

  openCreateWizard(config: any) {
    if (config?.type) {
      this.formUtilService.setCreateEntityForm(config, false, {}, {});
    }
  }  

  logout() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    let data = Object.assign({}, environment.test_user);
    if (currentUser && currentUser.access_token) {
      data['token'] = currentUser.access_token
      lastValueFrom(this.apiService.logout(data)).then(result => {
        this.clearSessions();
      }).catch(error => {
        this.clearSessions();  
      });
    } else {
      this.clearSessions();
    }
  }

  clearSessions() {
    this.checkForErrors();
    this.messagingService.deregisterDeviceWithPhoenix();
    localStorage.clear();
    sessionStorage.clear();
    this.router.navigateByUrl('systems/login');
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
}
