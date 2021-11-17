import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-meetings',
  templateUrl: './meetings.component.html',
  styleUrls: ['./meetings.component.scss']
})
export class MeetingsComponent implements OnInit {

  constructor(private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'Learn', 'title': 'Learning' });
  }

  view(id: string) {
    document.getElementById(id).scrollIntoView({behavior: 'smooth', block: 'center'});
  }

}
