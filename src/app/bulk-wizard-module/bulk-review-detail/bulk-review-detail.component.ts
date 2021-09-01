import { Component, OnInit } from '@angular/core';
import { DatatableConfig } from 'src/app/_config/datatable.config';

@Component({
  selector: 'bulk-wizard-review-detail',
  templateUrl: './bulk-review-detail.component.html',
  styleUrls: ['./bulk-review-detail.component.scss']
})
export class BulkReviewDetailFormComponent implements OnInit {
  page = DatatableConfig.REVIEW_DETAIL;
  data = [];
  processedData = [];

  constructor() { }

  ngOnInit() {
    this.data = JSON.parse(sessionStorage.getItem("wizardLineItems"));
    this.processedData = JSON.parse(sessionStorage.getItem("wizardProcessedLineItems"));
    console.log(this.processedData);
  }
}