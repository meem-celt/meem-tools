import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { UserService } from 'src/app/_services/user.service';

@Component({
  selector: 'app-internal-server-error',
  templateUrl: './internal-server-error.component.html',
  styleUrls: ['./internal-server-error.component.scss']
})
export class InternalServerErrorComponent {
  constructor(public router: Router, public location: Location, private userService: UserService) { }

  home() {
    this.router.navigateByUrl(this.userService.userProfileDetails.starting_page);
  }

  reload() {
    let route = localStorage.getItem('previousUrl');
    if (route) {
      this.router.navigateByUrl(route);
    } else {
      this.location.back();
    }
  }
}
