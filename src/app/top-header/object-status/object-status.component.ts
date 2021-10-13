import { Component, OnInit, Input, ChangeDetectorRef, SimpleChanges, OnChanges } from '@angular/core';
import { ApiService } from 'src/app/_services/api.service';

@Component({
  selector: 'app-object-status',
  templateUrl: './object-status.component.html',
  styleUrls: ['./object-status.component.scss']
})
export class ObjectStatusComponent implements OnInit {
  @Input() widgetStatus: any;
  data: any;

  constructor() { }

  ngOnInit() {
    this.getStatus();
  }

  getStatus() {
    this.data = this.widgetStatus;
    console.log(this.data);
  }
}
