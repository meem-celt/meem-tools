import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-line-items-list',
  templateUrl: './line-items-list.component.html',
  styleUrls: ['./line-items-list.component.scss']
})
export class LineItemsListComponent {
  @Input() leadId: number;
  @Input() lineItemData: any;
  @Input() isPackage: boolean;
  end = 3;

  constructor(private router: Router) { }

  navigate(id: string) {
    this.router.navigate(['/core/lineItemDetail/', id]);
  }
}
