import { Component, OnInit, HostListener } from '@angular/core';
import { DataShareService } from '../_services/dataShare.service';

@Component({
  selector: 'app-top-header',
  templateUrl: './top-header.component.html',
  styleUrls: ['./top-header.component.scss']
})
export class TopHeaderComponent implements OnInit {
  sticky = false;
  month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];
  date = new Date();
  dateString = this.date.getDate() + " "
               + this.month_names[this.date.getMonth()] + " '"
               + this.date.getFullYear() % 100;

  addToggle = false;

  constructor(private dataShare: DataShareService) { }

  ngOnInit() {
  }

  @HostListener("window:scroll", [])
  onWindowScroll() {

    const number = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    if (number > 50) {
      this.sticky = true;
    } else {
      this.sticky = false;
    }

  }

  toggle() {
    // this.addToggle = !this.addToggle;
    this.dataShare.toggleAddState(true);
  }

}
