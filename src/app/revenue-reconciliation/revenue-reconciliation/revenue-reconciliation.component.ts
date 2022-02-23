import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-revenue-reconciliation',
  templateUrl: './revenue-reconciliation.component.html',
  styleUrls: ['./revenue-reconciliation.component.scss']
})
export class RevenueReconciliationComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
    console.log("inside revenue recon")
  }

}
