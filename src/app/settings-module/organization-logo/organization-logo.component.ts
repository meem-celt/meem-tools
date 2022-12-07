import { Component, OnInit, ViewChild } from '@angular/core';
import { ChangeImageModalComponent } from '../change-image-modal/change-image-modal.component';
import { UserService } from 'src/app/_services/user.service';

@Component({
  selector: 'app-organization-logo',
  templateUrl: './organization-logo.component.html',
  styleUrls: ['./organization-logo.component.scss']
})
export class OrganizationLogoComponent implements OnInit {
  @ViewChild('changeImageModal', {static: false}) changeImageModal: ChangeImageModalComponent;
  logo: any;

  constructor(private userService: UserService) { }

  ngOnInit(): void {
    this.getUserDetails();
  }

  getUserDetails() {
    let userDetails = { ...this.userService.userProfileDetails};
    this.logo = userDetails?.logo ? userDetails.logo : './assets/images/voiro_logo.svg';
  }

  openChangeModal() {
    this.changeImageModal.openModal();
  }
}
