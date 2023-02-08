import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-history',
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.scss']
})
export class HistoryComponent {
  @Input() historyData;
  @Input() meta;
  isNumber = isNaN;
  showActionButton = false;


  actionOnClick(action) {
    if (action.type) {
      switch (action.type) {
        case ('download'):
          
        default:
          return;
      }
    }
  }
}
