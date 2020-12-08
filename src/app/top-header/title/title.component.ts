import { Component, OnInit, Input } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { ActivatedRoute, NavigationStart, Router } from '@angular/router';

@Component({
  selector: 'app-title',
  templateUrl: './title.component.html',
  styleUrls: ['./title.component.scss']
})
export class TitleComponent implements OnInit {
  pageDetailsLoaded = false;
  pageDetails;
  @Input() sticky;
  excludedRoutes = ['campaignDetail'];
  includeChannelLoader = ['advertiser','brand','agency'];
  channelLoader = false
  constructor(private dataShare: DataShareService,private router: Router,route:ActivatedRoute) { 
    this.setLoaderState();
    router.events.forEach((event) => {
      if (event instanceof NavigationStart) {
        this.pageDetails = {};
        this.pageDetailsLoaded = false;
        this.channelLoader = false;
      }
      this.setLoaderState();
    });
  }

  ngOnInit(): void {
    this.dataShare.getStickyHeaderTitle().subscribe(result => {
      this.pageDetails = result;
      if(this.pageDetails.page || this.pageDetails.title) {
        this.pageDetailsLoaded = true;
      }
    });
  }

  setLoaderState() {
    this.includeChannelLoader.forEach(route => {
      if (this.router.url.includes(route)) {
        this.channelLoader = true;
      }
    });
  }

}
