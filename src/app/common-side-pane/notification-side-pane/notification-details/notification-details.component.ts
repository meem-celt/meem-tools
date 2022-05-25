import { Component, Input, OnInit, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-notification-details',
  templateUrl: './notification-details.component.html',
  styleUrls: ['./notification-details.component.scss']
})
export class NotificationDetailsComponent implements OnInit {
  @Input() tab;
  constructor() { }

  ngOnInit(): void {

  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes && changes.tab && changes.tab.currentValue !== undefined) {
      console.log(changes.tab.currentValue)
    }
  }

}
