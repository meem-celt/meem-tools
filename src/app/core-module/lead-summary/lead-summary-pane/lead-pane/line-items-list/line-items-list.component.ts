import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'app-line-items-list',
  templateUrl: './line-items-list.component.html',
  styleUrls: ['./line-items-list.component.scss']
})
export class LineItemsListComponent implements OnInit {
  @Input() leadId;
  @Input() lineItemData;
  end = 3;
  constructor() { }

  ngOnInit(): void {
    console.log(this.lineItemData)
  } 
 

}
