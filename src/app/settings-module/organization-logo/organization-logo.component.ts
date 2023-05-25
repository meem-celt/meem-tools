import { Component, OnInit, ViewChild } from '@angular/core';
import { ChangeImageModalComponent } from './change-image-modal/change-image-modal.component';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { StartupService } from 'src/app/_services/startUp.service';

@Component({
  selector: 'app-organization-logo',
  templateUrl: './organization-logo.component.html',
  styleUrls: ['./organization-logo.component.scss']
})
export class OrganizationLogoComponent implements OnInit {
  @ViewChild('changeImageModal', {static: false}) changeImageModal: ChangeImageModalComponent;
  logo: string;

  constructor(private startUpService: StartupService, private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.logo = this.startUpService.startupData?.client_logo ?? './assets/images/voiro_logo.svg';
  }

  getUserDetails() {
    this.startUpService.load().then(() => {
      this.logo = this.startUpService.startupData?.client_logo ?? './assets/images/voiro_logo.svg';
      this.dataShare.toggleNewOrgLogo(true);
    });
  }
}
