import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-advertiser-detail',
  templateUrl: './advertiser-detail.component.html',
  styleUrls: ['./advertiser-detail.component.scss']
})
export class AdvertiserDetailComponent implements OnInit {

  constructor(private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'Learn', 'title': 'Learning' });
  }

  view(id: string) {
    document.getElementById(id).scrollIntoView({behavior: 'smooth', block: 'center'});
  }

}
