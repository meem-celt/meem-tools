import { Component, ViewChild, ElementRef, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ChangeProfileModalComponent } from './change-profile-modal/change-profile-modal.component';
import { SearchComponent } from '../search/search.component';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { PageComponentActionsService } from 'src/app/_services/pageConfig.service';
import { AuthenticationService } from 'src/app/_services/authentication.service';
import { FormUtilService } from 'src/app/_services/form-util.service';
import { StartupService } from 'src/app/_services/startUp.service';
import { UserService } from 'src/app/_services/user.service';
import { AppConfig } from 'src/app/app.config';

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
    private config: AppConfig,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private pageConfig: PageComponentActionsService,
    private formUtilService: FormUtilService,
    private startUpService: StartupService,
    private userService: UserService,
    private cdr: ChangeDetectorRef,
    public authenticationService: AuthenticationService) { }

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
    this.logo = this.startUpService.startupData?.client_logo;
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
      this.createConfig = [];
      if (result?.length) {
        this.createConfig = result.reverse();
      }
      this.cdr.detectChanges();
    });
  }

  getDashboardConfig() {
    this.apiService.getConfiguration('type=Dashboard').subscribe(result => {
      if (result?.length) {
        this.dashboardConfig = result.map(el => {
          let name = el.name.replaceAll('-', ' ');
          return { ...el.config, name, url: '/dashboard/' + name };
        });
        this.dashboardConfig = this.dashboardConfig.filter(el => !el.hideFromDropdown);
        this.dashboardConfig.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      } else {
        this.dashboardConfig = [];
      }
      this.cdr.detectChanges();
    });
  }

  openCreateWizard(config: any) {
    if (config?.type) {
      this.formUtilService.setCreateEntityForm(config, false, {}, {});
    }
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
}
