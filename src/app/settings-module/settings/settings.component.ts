import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ChangeImageModalComponent } from '../change-image-modal/change-image-modal.component';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  host: {
    class:'d-flex container-fluid'
  }
})
export class SettingsComponent implements OnInit {
  @ViewChild('changeImageModal', {static: false}) changeImageModal: ChangeImageModalComponent;
  logo: any;
  title = 'Settings';
  tabType = "organizationLogo";

  constructor(
    private dataShare: DataShareService,
    private apiService: ApiService,
    private breadcrumbService: BreadcrumbService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'settings', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({type: 'Settings', label: this.title, url: this.router.url });
    document.getElementsByTagName('body')[0].style.background = 'linear-gradient(180deg, #1a1c2a 40%, #dfdfe6 40%)';
    this.getUserDetails();
    document.documentElement.style.setProperty('--backgroundImageHeight', "50%");
  }

  getUserDetails() {
    this.apiService.getUserProfileDetails().subscribe(result => {
      if(result.logo) {
        this.logo = result.logo;
      } else {
        this.logo = './assets/images/voiro_logo.svg';
      }
    })
  }

  openChangeModal() {
    this.changeImageModal.openModal();
  }

  ngOnDestroy() {
    document.getElementsByTagName('body')[0].style.removeProperty('background');
  }

}
