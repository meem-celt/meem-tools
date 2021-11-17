import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-old-home',
  templateUrl: './old-home.component.html',
  styleUrls: ['./old-home.component.scss']
})
export class OldHomeComponent implements OnInit {

  constructor(private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'Learn', 'title': 'Learning' });
  }

  view(id: string) {
    document.getElementById(id).scrollIntoView();
  }

}
