import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-line-items-list',
  templateUrl: './line-items-list.component.html',
  styleUrls: ['./line-items-list.component.scss']
})
export class LineItemsListComponent implements OnInit {
  @Input() leadId;
  @Input() lineItemData;
  @Input() loadLineItems;
  @Input() isPackage;
  end = 3;
  constructor(private router: Router) { }

  ngOnInit(): void {
  } 

  navigate(id) {
    this.router.navigate(['/core/lineItemDetail/', id]);
  }
}
