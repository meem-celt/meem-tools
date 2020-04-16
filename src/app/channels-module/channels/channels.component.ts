import { Component, OnInit } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
  selector: 'app-channels',
  templateUrl: './channels.component.html',
  styleUrls: ['./channels.component.scss']
})
export class ChannelsComponent implements OnInit {
  title = 'Channels';
  sticky = false;
  page = DatatableConfig.CHANNELS;
  expandDatatable = false;

  advertisers = {
    "total": "50",
    "active": "40",
    "new_added": "6",
    "top":
      [{
        'logo': null,
        'name': 'Myntra'
      }, {
        'logo': null,
        'name': 'Hindustan Unilever Ltd'
      }, {
        'logo': null,
        'name': 'Dailyhunt'
      }, {
        'logo': null,
        'name': 'TikTok'
      }]
  };

  constructor(private dataShare: DataShareService) {
    this.dataShare.setStickyHeaderTitle(this.title);
    this.dataShare.getToggleSticky().subscribe(result => {
      this.sticky = result;
    });
  }

  ngOnInit() {
  }

  toggleView(event) {
    this.expandDatatable = event;
  }



}
