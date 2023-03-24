import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-training-nav',
  templateUrl: './training-nav.component.html',
  styleUrls: ['./training-nav.component.scss']
})
export class TrainingNavComponent implements OnInit {
  public keepOriginalOrder = (a, b) => a.key;  
  viewInsights={
    "StickyHeaders": "/training/stickyHeader",
    "Dashboard":"/training/dashboard",
    "Errors & Warnings":"/training/errorAndWarnings",
    "Channels":"/training/channels",
    "Revenue Drill-down":"/training/revenueDrillDown"
  };
  
  create={
    "Leads": "/training/leads",
    "Line Items":"/training/lineItems",
    "Campaigns":"/training/campaigns",
    "Goals":"/training/goals",
    "Tickets":"/training/tickets",
    "Proposals":"/training/proposals"
  };
  automate={
    "Advertiser Detail": "/training/advertiserDetail",
    "Brand Detail": "/training/brandDetail",
    "Agency Detail": "/training/agencyDetail"};
  organize= 
    {"Contacts": "/training/contacts",
    "Meetings": "/training/meetings"}
  
  constructor() { }

  ngOnInit(): void {
  }  
}
