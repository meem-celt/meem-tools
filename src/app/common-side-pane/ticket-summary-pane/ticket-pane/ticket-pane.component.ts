import { Component, Input } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';
import { Utility } from 'src/app/_helper/utils';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-ticket-pane',
  templateUrl: './ticket-pane.component.html',
  styleUrls: ['./ticket-pane.component.scss']
})
export class TicketPaneComponent{

  @Input() ticketName;
  @Input() ticketId;
  @Input() status;
  
  count = 0;
  metaCountDisplay = 6;
  subTab = 0;

  constructor(private service: ApiService, private dataShare:DataShareService, private router: Router) { }

  getTitleCase(string) {
    return Utility.getTitleCase(string);
  }

}
