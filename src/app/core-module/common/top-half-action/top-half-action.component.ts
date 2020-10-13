import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-top-half-action',
  templateUrl: './top-half-action.component.html',
  styleUrls: ['./top-half-action.component.scss']
})
export class TopHalfActionComponent implements OnInit {

  excludedRoutes = ['campaignDetail'];
  hideIcon = false;

  constructor(private router: Router) {
    this.excludedRoutes.forEach(route => {
      if (router.url.includes(route)) {
        this.hideIcon = true;
      }
    })
  }

  ngOnInit(): void {
  }

}
