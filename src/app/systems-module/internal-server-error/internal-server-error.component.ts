import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { UserService } from 'src/app/_services/user.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-internal-server-error',
  templateUrl: './internal-server-error.component.html',
  styleUrls: ['./internal-server-error.component.scss']
})
export class InternalServerErrorComponent implements OnInit {
  route = '';
  user: string;

  constructor(public router: Router, public location: Location, private userService: UserService) { }

  ngOnInit(): void {
    let route = localStorage.getItem('previousUrl');
    if (route) {
      this.route = window.location.protocol + '//' + window.location.host + '/' + environment.base_url.replace('/', '') + route;
    }
    this.user = this.userService.userProfileDetails?.username ?? '';
  }

  home() {
    this.router.navigateByUrl(this.userService.userProfileDetails.landing_page);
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
