import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-day-detail',
  templateUrl: './day-detail.component.html',
  styleUrls: ['./day-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'd-flex container-fluid p-3'
  }
})
export class DayDetailComponent implements OnInit {
  @Input() externalData: any;
  datas = [1, 2];

  constructor() { }

  ngOnInit(): void {
    console.log(this.externalData, "init")
  }
}
