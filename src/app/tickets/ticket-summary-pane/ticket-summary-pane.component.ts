import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-ticket-summary-pane',
  templateUrl: './ticket-summary-pane.component.html',
  styleUrls: ['./ticket-summary-pane.component.scss']
})
export class TicketSummaryPaneComponent implements OnChanges {
  @Input() ticketId;
  @Output() public openEditPane = new EventEmitter<boolean>();

  contextName = '';
  loaded = false;
  name: string = '';
  status: string = '';

  constructor(
    private dataShare:DataShareService, 
    private router: Router, 
    private service:ApiService
  ) {
  }

  ngOnChanges(changes) {
    if (changes && changes.ticketId && changes.ticketId.currentValue !== undefined) {
      this.ticketId = changes.ticketId.currentValue;
      this.getData();
    }
  }

  getData() {
    this.service.getTicket(this.ticketId, { fields:'content_type__model,object_id,status__name' }).subscribe(res => {
      if (res) {
        if (res.content_type.model === 'lineitem') {
          res.content_type.model = 'lineItem'
        }
        this.service.getBaseURL(`core/${res.content_type.model}/${res.object_id}/?fields=name`).subscribe(rslt => {
          this.name = rslt.name;
          this.status = res.status.name;
          this.contextName = res.content_type.name;
          this.loaded = true;
        })
      }
    });
  }

  openEditPaneTrigger() {
    this.openEditPane.emit(true);
  }

  closeNav() {
    this.dataShare.toggleTicketsPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
  }
}
