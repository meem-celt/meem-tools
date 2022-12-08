import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-ticket-pane',
  templateUrl: './ticket-pane.component.html',
  styleUrls: ['./ticket-pane.component.scss']
})
export class TicketPaneComponent implements OnInit {
  @Output() openEditPane = new EventEmitter<any>();
  @Output() closePane = new EventEmitter<boolean>();
  @Input() data: any;
  id: number;
  contextName: string;
  loaded = false;
  name: string;
  status: string;
  subTab: number;
  tabs = [];
  permission: string;
  
  constructor(private service: ApiService, private utilsService: UtilsService) { }

  ngOnInit(): void {
    this.id = this.data.id;
    if (this.utilsService.isPageComponentActions('ticketsTimeline')) {
      this.tabs.push('Timeline');
      this.subTab = 0;
    }
  }

  getBaseData(result: any) {
    if (result && result.content_type.hasOwnProperty('model')) {
      this.permission = result.current_user_permission;
      this.status = result.status ? result.status.name : 'To do';
      this.contextName = result.content_type ? result.content_type.model : '';
      result.content_type.model === 'lineitem' ? result.content_type.model = 'lineItem' : '';
      this.service.getBaseURL(`core/${result.content_type.model}/${result.object_id}/?fields=name`).subscribe(res => {
        this.name = res.name;
        this.loaded = true;
      });
    }
  }
}
