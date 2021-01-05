import { Component, ViewChild, ElementRef, OnInit } from '@angular/core';
import { AuthenticationService } from '../_services/authentication.service';
import { Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BasicComponent } from '../search-module/basic/basic.component';
import { MessagingService } from '../_services/messaging.service';
import { ChangeProfileModalComponent } from './change-profile-modal/change-profile-modal.component';
import { ApiService } from '../_services/api.service';
import { DataShareService } from '../_services/dataShare.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {

  displayPicture: string = '';
  logo: string = '';
  name:string = '';
  ovalBgColor: string = '';
  @ViewChild('changeProfileModal', {static: false}) changeProfileModal: ChangeProfileModalComponent;
  @ViewChild('scrollElement', {static: false}) scrollElement: ElementRef;
  isScrollabled = false;

  constructor(private authService: AuthenticationService,
    private apiService: ApiService,
    private router: Router,
    private dataShare: DataShareService,
    private modalService: BsModalService,
    private fcmService: MessagingService) {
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
    })
    this.getUserDetails();
  }

  getUserDetails() {
    this.apiService.getUserProfileDetails().subscribe(result => {
      this.logo = result.logo;
      this.name = result.first_name + ' ' + result.last_name;
      this.displayPicture = result.display_picture;

      if (!this.displayPicture) {
        this.ovalBgColor = this.dataShare.getRandomColor();
      }
    })
  }

  openCreateWizard(type) {
    switch(type) {
      case 'lead': 
        this.dataShare.toggleWizardState({'open': true, 'id': null, 'type': 'leadWizard', 'title': 'Lead'});
        break;
      case 'line-item': 
        localStorage.removeItem('lineItem');
        this.dataShare.toggleWizardState({'open': true, 'id': null, 'type': 'lineItemWizard', 'title': 'Line Item', 'createAnother': false, 'customDisplayData': false});
        break;
      default:
        break;
    }
  }

  logout() {
    this.fcmService.removeDevice();
    this.authService.logout();
    this.router.navigateByUrl('/');
  }

  openChangeModal() {
    this.changeProfileModal.openModal();
  }

  openSearch() {
    this.modalService.show(BasicComponent, { class: 'modal-lg modal-dialog-centered rounded' });
  }

  isScrollAbled() {
    this.isScrollabled = false;
    if (this.scrollElement.nativeElement.clientHeight < this.scrollElement.nativeElement.scrollHeight) {
      this.isScrollabled = true;
    }
  }
}
