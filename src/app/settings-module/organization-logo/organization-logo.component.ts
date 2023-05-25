import { Component, OnInit, ViewChild } from '@angular/core';
import { ChangeImageModalComponent } from './change-image-modal/change-image-modal.component';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-organization-logo',
  templateUrl: './organization-logo.component.html',
  styleUrls: ['./organization-logo.component.scss']
})
export class OrganizationLogoComponent implements OnInit {
  @ViewChild('changeImageModal', {static: false}) changeImageModal: ChangeImageModalComponent;
  logo: any;

  constructor(private apiService: ApiService) { }

  ngOnInit(): void {
    this.getUserDetails();
  }

  getUserDetails() {
    this.apiService.getUserProfileDetails().subscribe((data: any) => {
      this.logo = data?.logo ? data.logo : './assets/images/voiro_logo.svg';
    })
  }

  openChangeModal() {
    this.changeImageModal.openModal();
  }
}
