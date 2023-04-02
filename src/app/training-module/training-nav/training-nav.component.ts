import { Component } from '@angular/core';

@Component({
  selector: 'app-training-nav',
  templateUrl: './training-nav.component.html',
  styleUrls: ['./training-nav.component.scss']
})
export class TrainingNavComponent {
  dropDown = [
    {
      header: "View Insights",
      value: [
        {
          title: "StickyHeaders",
          url: "/training/stickyHeader"
        },
        {
          title: "Dashboard",
          url: "/training/dashboard"
        },
        {
          title: "Errors & Warnings",
          url: "/training/errorAndWarnings"
        },
        {
          title: "Channels",
          url: "/training/channels"
        },
        {
          title: "Revenue Drill-down",
          url: "/training/revenueDrillDown"
        }
      ]
    }, {
      header: "Create",
      value: [
        {
          title: "Leads",
          url: "/training/leads"
        },
        {
          title: "Line Items",
          url: "/training/lineItems"
        },
        {
          title: "Campaigns",
          url: "/training/campaigns"
        },
        {
          title: "Goals",
          url: "/training/goals"
        },
        {
          title: "Tickets",
          url: "/training/tickets"
        },
        {
          title: "Proposals",
          url: "/training/proposals"
        }
      ]
    }, {
      header: "automate",
      value: [
        {
          title: "Advertiser Detail",
          url: "/training/advertiserDetail"
        },
        {
          title: "Brand Detail",
          url: "/training/brandDetail"
        },
        {
          title: "Agency Detail",
          url: "/training/agencyDetail"
        },
      ]
    }, {
      header: "organize",
      value: [
        {
          title: "Contacts",
          url: "/training/contacts"
        },
        {
          title: "Meetings",
          url: "/training/meetings"
        }
      ]
    }, {
      header: "ANALYSE",
      value: [
        {
          title: "Reports",
          url: "/training/reports"
        }
      ]
    }, {
      header: "RECONCILE",
      value: [
        {
          title: "Revenue Reconciliation",
          url: "/training/revenueReconciliation"
        }
      ]
    }
  ]
}
