import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { UserService } from 'src/app/_services/user.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-page-not-found',
  templateUrl: './page-not-found.component.html',
  styleUrls: ['./page-not-found.component.scss']
})
export class PageNotFoundComponent implements OnInit {
  route = '';
  user: string;

  constructor(public router: Router, public location: Location, private userService: UserService) { }

  ngOnInit(): void {
    let route = localStorage.getItem('previousUrl');
    if (route) {
      this.route = window.location.protocol + '//' + window.location.host + '/' + environment.base_url.replace('/', '') + route;
    }
    this.user = this.userService.userProfileDetails?.username ?? '';
    this.clearCosmetixCache();
  }

  clearCosmetixCache() {
    Object.keys(localStorage).filter(key => key.includes('cosmetix')).forEach(key => {
      localStorage.removeItem(key);
    });
  }

  home() {
    this.router.navigateByUrl(this.userService.userProfileDetails.landing_page);
  }
}
