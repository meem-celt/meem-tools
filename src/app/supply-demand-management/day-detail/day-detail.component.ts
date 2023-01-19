import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-day-detail',
  templateUrl: './day-detail.component.html',
  styleUrls: ['./day-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayDetailComponent implements OnInit {
  @Input() externalData: any;

  constructor() { }

  ngOnInit(): void {
    console.log(this.externalData, "init")
  }
}
