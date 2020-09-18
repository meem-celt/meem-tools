import { Component, OnInit, ViewChild } from '@angular/core';
import { AuthenticationService } from '../_services/authentication.service';
import { Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BasicComponent } from '../search-module/basic/basic.component';
import { ChangeProfileModalComponent } from './change-profile-modal/change-profile-modal.component';
import { ApiService } from '../_services/api.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {

  displayPicture: any;
  @ViewChild('changeProfileModal', {static: false}) changeProfileModal: ChangeProfileModalComponent;

  constructor(private authService: AuthenticationService,
    private apiService: ApiService,
    private router: Router,
    private modalService: BsModalService) { }

  ngOnInit(): void {
    this.getUserDetails();
  }

  getUserDetails() {
    this.apiService.getUserProfileDetails().subscribe(result => {
      this.displayPicture = result.display_picture;
    })
  }

  logout() {
    this.authService.logout();
    this.router.navigateByUrl('/');
  }

  openChangeModal() {
    this.changeProfileModal.openModal();
  }

  openSearch() {
    this.modalService.show(BasicComponent, { class: 'modal-lg modal-dialog-centered rounded' });
  }
}
