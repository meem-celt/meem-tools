import { Component, Input, OnInit } from '@angular/core';
import { Utility } from 'src/app/_helper/utils';
import { UtilsService } from 'src/app/_services/utils.service';

@Component({
  selector: 'app-ticket-pane',
  templateUrl: './ticket-pane.component.html',
  styleUrls: ['./ticket-pane.component.scss']
})
export class TicketPaneComponent implements OnInit {
  @Input() ticketId;
  @Input() status;
  subTab: number;
  tabs = [];

  constructor(private utilsService: UtilsService) { }

  ngOnInit(): void {
    if (this.utilsService.isPageComponentActions('ticketsTimeline')) {
      this.tabs.push('Timeline');
      this.subTab = 0;
    }
  }

  getTitleCase(string: string) {
    return Utility.getTitleCase(string);
  }
}
