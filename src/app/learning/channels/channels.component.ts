import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-channels',
  templateUrl: './channels.component.html',
  styleUrls: ['./channels.component.scss']
})
export class ChannelsComponent implements OnInit {

  constructor(private dataShare: DataShareService) { }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'Learn', 'title': 'Learning' });
  }

}
