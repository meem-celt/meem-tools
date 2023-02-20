import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-permission-denied',
  templateUrl: './permission-denied.component.html',
  styleUrls: ['./permission-denied.component.scss']
})
export class PermissionDeniedComponent implements OnInit {
  route = '';

  constructor(public router: Router, public location: Location) { }

  ngOnInit(): void {
    let route = localStorage.getItem('previousUrl');
    if (route) {
      this.route = window.location.protocol + '//' + window.location.host + '/' + environment.base_url.replace('/', '') + route;
    }
  }
}
