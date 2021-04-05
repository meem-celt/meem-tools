import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';

@Component({
  selector: 'app-tickets',
  templateUrl: './tickets.component.html',
  styleUrls: ['./tickets.component.scss'],
  host: {
    class: 'd-flex container-fluid'
  }
})
export class TicketsComponent implements OnInit {
  page = DatatableConfig.TICKETS;
  title = 'Tickets';

  /* Variables for tickets breakdown widget */
  useCurrencyFormat: boolean = true;
  widgetHeight = 185;
  summaryData= { "overdue": null, "delivered__sum": null, "booked__sum": null, "projection__sum": null, "pipeline__sum": null, "target__sum": null };
  widgetHeader = {
    title: 'Tickets SLA',
    subtitle: ''
  }
  widgetMappings = [
    {
      label: 'Overdue',
      isMain: true,
      isBar: false,
      value: 'overdue'
    },
    {
      label: 'Delivered',
      isMain: false,
      isBar: true,
      value: 'delivered__sum'
    },
    {
      label: 'Booked',
      isMain: false,
      isBar: false,
      value: 'booked__sum'
    },
    {
      label: 'Projection',
      isMain: false,
      isBar: false,
      value: 'projection__sum'
    }, 
    {
      label: 'Pipeline',
      isMain: false,
      isBar: false,
      value: 'pipeline__sum'
    }, 
    {
      label: 'Target',
      isMain: false,
      isBar: false,
      value: 'target__sum'
    }, 
  ]

  /* Variables for critical tickets widget */
  criticalTicketsHeader = {
    title: 'Critical Tickets',
    subtitle: ''
  };  
  criticalTicketsFooter= {
    value: 0,
    text: 'goals reconciled'
  }
  criticalTickets = '0';

  /* Variables for Tickets Pane */
  ticketPaneToggle: boolean = false;
  ticketClickId: string;
  ticketClickName: string;

  addButtonToggle: boolean;
  editButtonToggle: boolean;
  id: number;
  paneKey: string;

  constructor(
    private dataShare: DataShareService, 
    private router: Router,
    private breadcrumbService: BreadcrumbService
  ) {
    this.dataShare.toggleEditPencilTopHeaderState(false);
    this.breadcrumbService.addBreadcrumb({type: 'Tickets', label: this.title, url: this.router.url });

    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
        this.paneKey = result['key'];
      }
    });

    this.dataShare.getToggleEditPaneState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.editButtonToggle = result['isOpened'];
        this.paneKey = result['key'];
      }
    });


    this.dataShare.getTicketsPane().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.ticketPaneToggle = result['isOpened'];
        this.ticketClickId = result['id'];
      }   
    });
  }

  openEditPane() {
    this.dataShare.toggleTicketsPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
    this.dataShare.toggleEditPaneState({'isOpened': true, 'activeURL': this.router.url});
  }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'tickets', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({type: 'Tickets', label: this.title, url: this.router.url });
    document.getElementsByTagName('body')[0].style.background = 'linear-gradient(180deg, #1a1c2a 40%, #dfdfe6 40%)';
    document.documentElement.style.setProperty('--backgroundImageHeight', "50%");
  }


}
