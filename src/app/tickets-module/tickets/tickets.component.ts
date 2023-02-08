import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { lastValueFrom, Subscription } from 'rxjs';
import { format, startOfMonth } from 'date-fns/esm';
import { CompactType, GridsterConfig, GridType } from 'angular-gridster2';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { ApiService } from 'src/app/_services/api.service';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UserService } from 'src/app/_services/user.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-tickets',
  templateUrl: './tickets.component.html',
  host: {
    class: 'd-flex flex-column container-fluid dashwrap'
  }
})
export class TicketsComponent implements OnInit {
  page = DatatableConfig.TICKETS;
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
  expandTableView = false;
  globalFilterSubscription: Subscription;
  globalFilter: any;
  options: GridsterConfig = {
    maxCols: 4,
    minCols: 4,
    gridType: GridType.VerticalFixed,
    compactType: CompactType.CompactUpAndLeft,
    fixedRowHeight: 196,
    setGridSize: true,
    margin: 20
  };
  grid = [
    {
      x: 0,
      y: 0,
      cols: 1,
      rows: 1
    },
    {
      x: 1,
      y: 0,
      cols: 2,
      rows: 1
    },
    {
      x: 2,
      y: 0,
      cols: 1,
      rows: 1
    }
  ];
  config = [
    {
      x_axis: 0,
      y_axis: 0,
      width: 1,
      height: 1,
      chart_type: 'Scorecard'
    },
    {
      x_axis: 1,
      y_axis: 0,
      width: 2,
      height: 1,
      chart_type: 'Progress'
    },
    {
      x_axis: 2,
      y_axis: 0,
      width: 1,
      height: 1,
      chart_type: 'Scorecard'
    }
  ];

  constructor(
    private service: ApiService,
    private dataShare: DataShareService,
    private router: Router,
    private breadcrumbService: BreadcrumbService,
    private userService: UserService) { }

  ngOnInit(): void {
    this.globalFilterSubscription = this.dataShare.getGlobalFilter().subscribe(result => {
      let formatData = {};
      if (result && Object.keys(result).length) {
        Object.keys(result).forEach(key => {
          if (result[key] !== undefined && result[key] !== null) {
            if (Array.isArray(result[key])) {
              formatData[key] = result[key].map((value: any) => typeof value == 'object' ? value?.id : value).join(',');
            } else {
              formatData[key] = typeof result[key] == 'object' ? result[key]?.id : result[key];
            }
          }
        });
      }
      if (Object.keys(formatData).length && !Utility.deepEqual(this.globalFilter, formatData)) {
        this.globalFilter = {...formatData};
      }
    });
    this.dataShare.setStickyHeaderTitle({ 'page': 'tickets', 'title': 'Tickets' });
    this.dataShare.setPermission('admin');
    this.breadcrumbService.addBreadcrumb({ type: 'Tickets', label: 'Tickets', url: this.router.url });
    localStorage.removeItem('ticketId');
    this.getDataForWidgets();
  }

  getDataForWidgets() {
    // this.startTime = new Date().getTime();
    // Get count of tickets created today.
    let today = format(new Date(), "yyyy-MM-dd");
    let reporter = this.userService?.userProfileDetails?.id;
    this.service.getTicket('count', { ticket_creation_date: today, reporter }).subscribe(result => {
      this.ticketsCreatedToday = result + '';
      // this.endTime = new Date().getTime();
      // this.mixpanelWidgetEvent('Tickets Raised Today');
    })

    // Get count of overdue tickets.
    let monthRangeValue = format(startOfMonth(new Date()), 'yyyy-MM-dd') + ',' + format((new Date()), 'yyyy-MM-dd');
    let createdThisMonth = 0;
    let overdueToday = 0;

    lastValueFrom(this.service.getTicket('count', { ticket_creation_date__range: monthRangeValue })).then(result => {
      createdThisMonth = result;
      lastValueFrom(this.service.getTicket('count', { expected_due_date: today })).then(result => {
        overdueToday = result;
        // Get number of tickets in each status
        let userId = this.userService?.userProfileDetails?.id;
        let submissionParams = {
          "report_parameters": {
            "time_dimension": "month",
            "date_range": {
              "start_date": format(startOfMonth(new Date()), 'yyyy-MM-dd'),
              "end_date": format(new Date(), "yyyy-MM-dd")
            },
            "dimensions": [
              "status", "status__name"
            ],
            "dimension_filters": [
              {
                "filters": [
                  {
                    "field": "assignees",
                    "value": userId,
                    "operator_string": "=",
                    "include": true
                  }
                ],
                "operator_string": "or"
              }
            ],
            "metrics": ["status__count"],
            "order_by": [
            ]
          }
        }
        this.service.getTicketMetrics(submissionParams).subscribe(result => {
          // Initialization
          this.summaryData = {};
          this.widgetMappings.forEach(item => {
            this.summaryData[item['value']] = 0;
          })

          if (createdThisMonth > 0)
            this.summaryData['overdue'] = Math.round((overdueToday / createdThisMonth) * 100);
          else
            this.summaryData['overdue'] = 0;

          result.forEach(status => {
            this.summaryData[this.convertToSnakeCase(status['status__name'])] = status['status__count'];
          })
          // this.endTime = new Date().getTime();
          // this.mixpanelWidgetEvent('Tickets SLA');
        })
      })
    });
  }

  toggleView(event: boolean) {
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
