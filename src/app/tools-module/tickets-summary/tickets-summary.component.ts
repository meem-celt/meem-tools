import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { addDays, addYears, endOfMonth, format, startOfMonth } from 'date-fns/esm';
import { CompactType, GridsterConfig, GridType } from 'angular-gridster2';
import { DatatableConfig } from 'src/app/_config/datatable.config';
import { BreadcrumbService } from 'src/app/_services/breadcrumb.service';
import { DataShareService } from 'src/app/_services/dataShare.service';
import { UserService } from 'src/app/_services/user.service';
import { Utility } from 'src/app/_helper/utils';

@Component({
  selector: 'app-tickets-summary',
  templateUrl: './tickets-summary.component.html',
  host: {
    class: 'd-flex flex-column container-fluid dashwrap'
  }
})
export class TicketsSummaryComponent implements OnInit {
  page = DatatableConfig.TICKETS;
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
  config = [];

  constructor(
    private dataShare: DataShareService,
    private router: Router,
    private breadcrumbService: BreadcrumbService,
    private userService: UserService) { }

  ngOnInit(): void {
    let today = new Date();
    let userId = this.userService?.userProfileDetails?.id;
    this.config = [
      {
        "x_axis": 0,
        "y_axis": 0,
        "width": 1,
        "height": 1,
        "chart_type": "Scorecard",
        "url": "core/ticket/metrics/",
        "params": {
          "report_parameters": {
            "annotate": [
              {
                "field": "status__count",
                "name": "Ticket_Count"
              }
            ],
            "date_range": {
              "end_date": format(addDays(today, -1), "yyyy-MM-dd"),
              "start_date": format(addYears(today, -2), "yyyy-MM-dd")
            },
            "metrics": [
              "status__count"
            ],
            "start_date_field_name": "expected_due_date",
            "end_date_field_name": "expected_due_date",
            "dimension_filters": [
              {
                "filters": [
                  {
                    "field": "reporter",
                    "value": userId,
                    "operator_string": "=",
                    "include": true
                  }
                ]
              }
            ]
          },
        },
        "title": "Tickets Breached SLA"
      },
      {
        "x_axis": 1,
        "y_axis": 0,
        "width": 2,
        "height": 1,
        "chart_type": "Progress",
        "showEmpty": true,
        "params": {
          "reports": [
            {
              "report_parameters": {
                "annotate": [
                  {
                    "field": "status__count",
                    "name": "Ticket Count"
                  }
                ],
                "date_range": {
                  "end_date": format(endOfMonth(today), "yyyy-MM-dd"),
                  "start_date": format(startOfMonth(today), "yyyy-MM-dd")
                },
                "metrics": [
                  "status__count"
                ],
                "dimensions": [
                  "status__name"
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
                    ]
                  }
                ]
              },
              "view": "core.views.TicketNewViewSet"
            },
            {
              "report_parameters": {
                "annotate": [
                  {
                    "field": "status__count",
                    "name": "Overdue_Count"
                  }
                ],
                "date_range": {
                  "end_date": format(addDays(today, -1), "yyyy-MM-dd"),
                  "start_date": format(addYears(today, -2), "yyyy-MM-dd")
                },
                "metrics": [
                  "status__count"
                ],
                "start_date_field_name": "expected_due_date",
                "end_date_field_name": "expected_due_date",
                "dimension_filters": [
                  {
                    "filters": [
                      {
                        "field": "assignees",
                        "value": userId,
                        "operator_string": "=",
                        "include": true
                      }
                    ]
                  }
                ]
              },
              "view": "core.views.TicketNewViewSet"
            },
            {
              "report_parameters": {
                "annotate": [
                  {
                    "field": "status__count",
                    "name": "Created_Count"
                  }
                ],
                "date_range": {
                  "end_date": format(endOfMonth(today), "yyyy-MM-dd"),
                  "start_date": format(startOfMonth(today), "yyyy-MM-dd")
                },
                "metrics": [
                  "status__count"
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
                    ]
                  }
                ]
              },
              "view": "core.views.TicketNewViewSet"
            }
          ]
        },
        "title": "Tickets SLA (MTD)",
        "dimensions": {
          "Completed": {
            "color": "#FFFFFF",
            "key": "status__name",
            "metric": "Ticket Count",
            "bar": true
          },
          "In Progress": {
            "color": "#19D27E",
            "key": "status__name",
            "metric": "Ticket Count"
          },
          "Not Started": {
            "color": "#FF9800",
            "key": "status__name",
            "metric": "Ticket Count"
          }
        },
        "highlight": {
          "name": "Overdue",
          "key": "Overdue",
          "isPercentage": true
        }
      },
      {
        "x_axis": 2,
        "y_axis": 0,
        "width": 1,
        "height": 1,
        "chart_type": "Scorecard",
        "url": "core/ticket/metrics/",
        "params": {
          "report_parameters": {
            "annotate": [
              {
                "field": "status__count",
                "name": "Ticket_Count"
              }
            ],
            "date_range": {
              "end_date": format(today, "yyyy-MM-dd"),
              "start_date": format(today, "yyyy-MM-dd")
            },
            "metrics": [
              "status__count"
            ],
            "dimension_filters": [
              {
                "filters": [
                  {
                    "field": "reporter",
                    "value": userId,
                    "operator_string": "=",
                    "include": true
                  }
                ]
              }
            ]
          },
        },
        "title": "Tickets Raised Today",
        "bottomInfo": {
          "params": {
            "metrics": [
              {
                "formula": "((Ticket_Count - Previous_Ticket_Count) / Previous_Ticket_Count) * 100",
                "name": "Percentage Change",
                "returnType": "float"
              }
            ],
            "reports": [
              {
                "report_parameters": {
                  "annotate": [
                    {
                      "field": "status__count",
                      "name": "Ticket_Count"
                    }
                  ],
                  "date_range": {
                    "end_date": format(today, "yyyy-MM-dd"),
                    "start_date": format(today, "yyyy-MM-dd")
                  },
                  "metrics": [
                    "status__count"
                  ],
                  "dimension_filters": [
                    {
                      "filters": [
                        {
                          "field": "reporter",
                          "value": userId,
                          "operator_string": "=",
                          "include": true
                        }
                      ]
                    }
                  ]
                },
                "view": "core.views.TicketNewViewSet"
              },
              {
                "report_parameters": {
                  "annotate": [
                    {
                      "field": "status__count",
                      "name": "Previous_Ticket_Count"
                    }
                  ],
                  "date_range": {
                    "end_date": format(addYears(today, -1), "yyyy-MM-dd"),
                    "start_date": format(addYears(today, -1), "yyyy-MM-dd")
                  },
                  "metrics": [
                    "status__count"
                  ],
                  "dimension_filters": [
                    {
                      "filters": [
                        {
                          "field": "reporter",
                          "value": userId,
                          "operator_string": "=",
                          "include": true
                        }
                      ]
                    }
                  ]
                },
                "view": "core.views.TicketNewViewSet"
              }
            ]
          }
        }
      }
    ];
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
