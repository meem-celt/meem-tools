import { Component, OnInit } from '@angular/core';
import { AuthenticationService } from '../_services/authentication.service';
import { Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { BasicComponent } from '../search-module/basic/basic.component';
import { MessagingService } from '../_services/messaging.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {

  constructor(private authService: AuthenticationService,
    private router: Router,
    private modalService: BsModalService,
    private fcmService: MessagingService) { }

  logout() {
    this.fcmService.removeDevice();
    this.authService.logout();
    this.router.navigateByUrl('/');
  }

  openSearch() {
    this.modalService.show(BasicComponent, { class: 'modal-lg modal-dialog-centered rounded'});
  }
}
