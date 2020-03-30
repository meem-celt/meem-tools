import { Component, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-revenue',
  templateUrl: './revenue.component.html',
  styleUrls: ['./revenue.component.scss']
})
export class RevenueComponent implements OnInit {
  @Output() public expandGraph = new EventEmitter<boolean>();

  data: any = [{
    month: 'October',
    label: 'Oct',
    target: 80,
    booked: 40,
    delivered: 20
  }, {
    month: 'November',
    label: 'Nov',
    target: 55,
    booked: 75,
    delivered: 70
  }, {
    month: 'December',
    label: 'Dec',
    target: 65,
    booked: 60,
    delivered: 35
  }, {
    month: 'January',
    label: 'Jan',
    target: 50,
    booked: 60,
    delivered: 40
  }, {
    month: 'February',
    label: 'Feb',
    target: 42,
    booked: 32,
    delivered: 0
  }, {
    month: 'March',
    label: 'Mar',
    target: 60,
    booked: 49,
    delivered: 0
  },
  {
    month: 'April',
    label: 'Apr',
    target: 48,
    booked: 55,
    delivered: 0
  },
  {
    month: 'May',
    label: 'May',
    target: 50,
    booked: 60,
    delivered: 0
  },
  {
    month: 'May',
    label: 'May',
    target: 50,
    booked: 60,
    delivered: 0
  }
  ].reverse();

  expand: boolean = false;
  constructor() { }

  ngOnInit() {
  }


  loadData(event) {
    console.log(event);
  }

  toggleExpand() {
    this.expand = !this.expand;
    this.expandGraph.emit(this.expand);
    // this.data = [... this.data];
  }
}
