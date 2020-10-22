import { Component, OnInit, ViewChild } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ChangeImageModalComponent } from '../change-image-modal/change-image-modal.component';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  host: {
    class:'row col mx-0 flex-column align-content-center'
  }
})
export class SettingsComponent implements OnInit {
  @ViewChild('changeImageModal', {static: false}) changeImageModal: ChangeImageModalComponent;
  logo: any;
  title = 'Settings';

  constructor(
    private dataShare: DataShareService,
    private apiService: ApiService
  ) {
  }

  ngOnInit(): void {
    this.getUserDetails();
    document.documentElement.style.setProperty('--backgroundImageHeight', "50%");
  }

  getUserDetails() {
    this.dataShare.toggleOrgLogoUpdated(true);
    this.apiService.getUserProfileDetails().subscribe(result => {
      this.logo = result.logo;
    })
  }

  openChangeModal() {
    this.changeImageModal.openModal();
  }

}
