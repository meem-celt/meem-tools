import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-detail-page',
  template: ''
})
export class detailPageComponent implements OnInit {
  id: number;
  data: any;
  optionsCount: number;
  optionsEnd = 3;
  expand = false;
  expandMetaData = false;
  expandWidget = false;
  expandTableView = false;
  page: string;
  loaded = false;
  isTargeting: boolean;
  targetingData: any;
  preset: string;
  adServer: string;
  routeSubscription: Subscription;
  metaDataConfig = {
    templateRows: 3,
    isDetailPage: true
  };

  constructor(public route: ActivatedRoute, public router: Router) { }

  ngOnInit(): void {
    this.routeSubscription = this.route.params.subscribe(params => {
      this.id = params['id'];
    });
  }

  onExpandMetadata(event: boolean) {
    this.expandMetaData = event;
  }
  
  onExpandWidget(event: boolean) {
    this.expandWidget = event;
  }

  toggleView(event: boolean) {
    this.expandTableView = event;
  }

  expandView() {
    this.expand = !this.expand;
  }

  valueChangeDetect(event: any) {
    if (event) {
      this.targetingData = event['targetingJSON'];
    }
  }
}
