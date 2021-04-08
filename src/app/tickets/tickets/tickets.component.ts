import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { format, startOfMonth } from 'date-fns';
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
  widgetHeight = 185;
  summaryData;
  widgetHeader = {
    title: 'Tickets SLA',
    subtitle: ''
  }
  widgetMappings = [
    {
      label: 'Overdue',
      isMain: true,
      isBar: false,
      isPercentage: true,
      value: 'overdue'
    },
    {
      label: 'To Do',
      isMain: false,
      isBar: false,
      value: 'to_do'
    },
    {
      label: 'Completed',
      isMain: false,
      isBar: true,
      value: 'completed'
    },
    {
      label: 'In Progress',
      isMain: false,
      isBar: false,
      value: 'in_progress'
    },
    {
      label: 'Not Started',
      isMain: false,
      isBar: false,
    value: 'not_started'
    }
  ]

  /* Variables for critical tickets widget */
  ticketsCreatedTodayHeader = {
    title: 'Tickets Raised Today',
  };
  ticketsCreatedToday;

  /* Variables for Tickets Pane */
  ticketPaneToggle: boolean = false;
  ticketClickId: string;
  ticketClickName: string;

  /* Filter Handling */
  datatableFilterParams = {};
  expandTableView = false;

  addButtonToggle: boolean;
  editButtonToggle: boolean;
  id: number;
  paneKey: string;

  constructor(
    private service: ApiService,
    private dataShare: DataShareService,
    private router: Router,
    private breadcrumbService: BreadcrumbService
  ) {
    this.dataShare.toggleEditPencilTopHeaderState(false);
    this.breadcrumbService.addBreadcrumb({ type: 'Tickets', label: this.title, url: this.router.url });

    this.dataShare.getToggleAddState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.addButtonToggle = result['isOpened'];
        this.paneKey = result['key'];
      }
    });

    this.dataShare.getToggleEditPaneState().subscribe(result => {
      if (this.router.url === result['activeURL']) {
        this.editButtonToggle = result['isOpened'];
        this.ticketClickId = result['id'];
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
    let id = this.ticketClickId;
    this.dataShare.toggleTicketsPane({ 'isOpened': false, 'activeURL': this.router.url, id: null });
    this.dataShare.toggleEditPaneState({ 'isOpened': true, 'activeURL': this.router.url, id: id });
  }

  ngOnInit(): void {
    this.dataShare.setStickyHeaderTitle({ 'page': 'tickets', 'title': this.title });
    this.breadcrumbService.addBreadcrumb({ type: 'Tickets', label: this.title, url: this.router.url });
    document.getElementsByTagName('body')[0].style.background = 'linear-gradient(180deg, #1a1c2a 40%, #dfdfe6 40%)';
    document.documentElement.style.setProperty('--backgroundImageHeight', "50%");
    this.getDataForWidgets();
  }

  valueChangeDetect(event) {
    if (event) {
      this.datatableFilterParams = event;
      this.getDataForWidgets();
    }
  }

  getDataForWidgets() {

    // Get count of tickets created today.
    let today = format(new Date(), "yyyy-MM-dd");
    this.service.getTicket('/count', { ticket_creation_date: today }).subscribe(result => {
      this.ticketsCreatedToday = result + '';
    })


    // Get count of overdue tickets.
    let monthRangeValue = format(startOfMonth(new Date()), 'yyyy-MM-dd') + ',' + format((new Date()), 'yyyy-MM-dd');
    let createdThisMonth = 0;
    let overdueToday = 0;

    this.service.getTicket('/count', { ticket_creation_date__range: monthRangeValue }).subscribe(result => {
      createdThisMonth = result;
    });

    this.service.getTicket('/count', { expected_due_date: today }).subscribe(result => {
      overdueToday = result;
    })

    // Get number of tickets in each status

    // change start date and end date, dimension filters.
    let dimensionFilters = [];

    Object.keys(this.datatableFilterParams).forEach(key => {
      if (key !== 'ticket_creation_date__range' && this.datatableFilterParams[key]){
        let values = this.datatableFilterParams[key].split(',')
        values.forEach(item => {
          let filter = {
            'field': key.split('__')[0],
            'value': item,
            'operator_string': '=',
            'include': true
          }
          dimensionFilters.push(filter);
        })
      }
    })

    let submissionParams = {
      "report_parameters": {
        "time_dimension": "month",
        "date_range": {
          "start_date": this.datatableFilterParams && this.datatableFilterParams['ticket_creation_date__range'] ? this.datatableFilterParams['ticket_creation_date__range'].split(',')[0] : format(startOfMonth(new Date()), 'yyyy-MM-dd'),
          "end_date": this.datatableFilterParams && this.datatableFilterParams['ticket_creation_date__range'] ? this.datatableFilterParams['ticket_creation_date__range'].split(',')[1] : format(new Date(), "yyyy-MM-dd")
        },
        "dimensions": [
          "status", "status__name"
        ],
        "dimension_filters": dimensionFilters,
        "metrics": ["status__count"],
        "order_by": [
        ]
      }
    }

    if (dimensionFilters.length > 0) {
      submissionParams.report_parameters.dimension_filters = [
        {
          'filters': dimensionFilters,
          'operator_string': 'or'
        }
      ]
    }

    this.service.getTicketMetrics(submissionParams).subscribe(result => {      
      // Initialization
      this.summaryData = {};
      this.widgetMappings.forEach(item => {
        this.summaryData[item['value']] = 0;
      })

      this.summaryData['overdue'] = Math.round((overdueToday / createdThisMonth) * 100);

      result.forEach(status => {
        this.summaryData[this.convertToSnakeCase(status['status__name'])] = status['status__count'];
      })
    })
  }

  toggleView(event) {
    this.expandTableView = event;
    this.dataShare.togglDataTableExpanded(event);
  }

  convertToSnakeCase(str) {
    let n = str.length;
    let str1 = "";

    for (let i = 0; i < n; i++) {
        if (str[i] === ' ')
          str1 = str1 + '_';
        else
          str1 = str1 + (str[i]).toLowerCase();
    }
    return str1;
  }
}